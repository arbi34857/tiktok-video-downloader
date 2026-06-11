import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";

// Path to admins JSON persistence file
const ADMINS_FILE = path.join(process.cwd(), "admins.json");
const BOOKINGS_FILE = path.join(process.cwd(), "offline_bookings.json");

// Core helper functions for Admin Credentials persistence
function getAdmins() {
  try {
    if (fs.existsSync(ADMINS_FILE)) {
      const data = fs.readFileSync(ADMINS_FILE, "utf-8");
      return JSON.parse(data) || [];
    }
  } catch (err) {
    console.error("Error reading admins.json", err);
  }
  return [];
}

function saveAdmins(admins: any[]) {
  try {
    fs.writeFileSync(ADMINS_FILE, JSON.stringify(admins, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing admins.json", err);
  }
}

function hashPassword(password: string) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Offline fallback store for robust backup syncing
function getOfflineBookings(): any[] {
  try {
    if (fs.existsSync(BOOKINGS_FILE)) {
      const data = fs.readFileSync(BOOKINGS_FILE, "utf-8");
      return JSON.parse(data) || [];
    }
  } catch (err) {
    console.error("Error reading offline bookings", err);
  }
  return [];
}

function saveOfflineBooking(booking: any) {
  try {
    const bookings = getOfflineBookings();
    bookings.push({
      id: booking.id || `offline_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      ...booking
    });
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing offline booking backup", err);
  }
}

function removeOfflineBooking(idOrEmail: string) {
  try {
    const bookings = getOfflineBookings();
    const updated = bookings.filter(b => b.id !== idOrEmail && b.email !== idOrEmail);
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(updated, null, 2), "utf-8");
  } catch (err) {
    console.error("Error removing offline booking", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Active user sessions (Token -> Username)
  const activeSessions = new Map<string, string>();

  // JSON and URL-encoded body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API Route: Save Appointments to Supabase (and dual-write locally)
  app.post("/api/book", async (req, res) => {
    try {
      const { name, email, phone, appointment_date, consultation_type, notes } = req.body;

      if (!name || !email || !appointment_date) {
        return res.status(400).json({ 
          success: false, 
          error: "Missing required booking details (name, email, or date)." 
        });
      }

      const supabaseProjectId = process.env.SUPABASE_PROJECT_ID || "oshvnitxhhxjvalyjnqs";
      const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || "sb_publishable_XaTYTzgKmh7E-0j_X_D2rQ_HYCEBSA6";

      const supabaseUrl = `https://${supabaseProjectId}.supabase.co/rest/v1/appointments`;
      
      const payload: any = {
        name,
        email,
        phone: phone || "",
        appointment_date,
        consultation_type: consultation_type || "General Support",
        notes: notes || "",
        created_at: new Date().toISOString()
      };

      // Always dual-write locally for robust admin view access even if database table is down
      saveOfflineBooking(payload);

      console.log("Saving row to Supabase tables:", supabaseUrl);

      const response = await fetch(supabaseUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": supabaseAnonKey,
          "Authorization": `Bearer ${supabaseAnonKey}`,
          "Prefer": "return=representation"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Supabase API request failed:", errorText);
        // Fail gracefully, report success since dual-write is captured
        return res.json({ 
          success: true, 
          message: "Appointment scheduled & synchronized locally! (Notice: Remote Supabase sync reported code " + response.status + ")",
          data: payload 
        });
      }

      const data = await response.json();
      return res.json({ success: true, message: "Appointment saved successfully!", data });
    } catch (error: any) {
      console.error("Unhandleable Supabase operation error:", error);
      return res.status(500).json({ 
        success: false, 
        error: "Internal server error connecting to Supabase database. Please try again." 
      });
    }
  });

  // API Route: Admin setup status checker
  app.get("/api/admin/setup-status", (req, res) => {
    const admins = getAdmins();
    return res.json({ hasAdmin: admins.length > 0 });
  });

  // API Route: Admin single-slot registration
  app.post("/api/admin/register", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, error: "Username and password are required." });
    }

    const admins = getAdmins();
    if (admins.length > 0) {
      return res.status(403).json({ 
        success: false, 
        error: "Registration slot is fully taken. No further admin accounts can be created." 
      });
    }

    const newAdmin = {
      username: username.trim(),
      passwordHash: hashPassword(password),
      registeredAt: new Date().toISOString()
    };

    saveAdmins([newAdmin]);
    return res.json({ 
      success: true, 
      message: "Admin account registered successfully! The single available slot has been claimed." 
    });
  });

  // API Route: Admin authenticate/login
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, error: "Username and password are required." });
    }

    const admins = getAdmins();
    const admin = admins.find(a => a.username.toLowerCase() === username.trim().toLowerCase());

    if (!admin || admin.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ success: false, error: "Invalid admin credentials." });
    }

    // Generate standard session string token
    const token = "admin-session-" + crypto.randomBytes(16).toString("hex");
    activeSessions.set(token, admin.username);

    return res.json({ 
      success: true, 
      token, 
      username: admin.username 
    });
  });

  // API Route: Get Appointments (Proxied securely from Supabase with Offline Backup fallback)
  app.get("/api/admin/appointments", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !activeSessions.has(authHeader.replace("Bearer ", ""))) {
      return res.status(401).json({ success: false, error: "Unauthorized access to administrator resources." });
    }

    const supabaseProjectId = process.env.SUPABASE_PROJECT_ID || "oshvnitxhhxjvalyjnqs";
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || "sb_publishable_XaTYTzgKmh7E-0j_X_D2rQ_HYCEBSA6";

    // Build default result set containing offline backups
    let results = getOfflineBookings();

    try {
      const supabaseUrl = `https://${supabaseProjectId}.supabase.co/rest/v1/appointments?select=*&order=appointment_date.desc`;
      const response = await fetch(supabaseUrl, {
        method: "GET",
        headers: {
          "apikey": supabaseAnonKey,
          "Authorization": `Bearer ${supabaseAnonKey}`
        }
      });

      if (response.ok) {
        const supabaseData = await response.json();
        if (Array.isArray(supabaseData)) {
          // Merge data intelligently, prioritizing supabase-records, but including offline backups
          const merged = [...supabaseData];
          results.forEach(localItem => {
            const exists = merged.some(remote => remote.email === localItem.email && remote.appointment_date === localItem.appointment_date);
            if (!exists) {
              merged.push(localItem);
            }
          });
          results = merged;
        }
      } else {
        console.warn("Supabase fetch appointments returned non-200. Serving local backed copy.");
      }
    } catch (err) {
      console.error("Failed to query Supabase appointments. Returning local storage backup.", err);
    }

    // Sort results by date desc
    results.sort((a, b) => {
      const dateA = new Date(a.appointment_date || a.created_at).getTime();
      const dateB = new Date(b.appointment_date || b.created_at).getTime();
      return dateB - dateA;
    });

    return res.json({ success: true, appointments: results });
  });

  // API Route: Delete/Resolve appointments row
  app.delete("/api/admin/appointments", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !activeSessions.has(authHeader.replace("Bearer ", ""))) {
      return res.status(401).json({ success: false, error: "Unauthorized access." });
    }

    const { email, appointment_date, id } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, error: "Appointment entry email is required for removal." });
    }

    // Remove from local offline database file
    removeOfflineBooking(id || email);

    // Attempt to remove from Supabase
    try {
      const supabaseProjectId = process.env.SUPABASE_PROJECT_ID || "oshvnitxhhxjvalyjnqs";
      const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || "sb_publishable_XaTYTzgKmh7E-0j_X_D2rQ_HYCEBSA6";

      let filterQuery = `email=eq.${encodeURIComponent(email)}`;
      if (id && !String(id).startsWith("offline_")) {
        filterQuery = `id=eq.${id}`;
      } else if (appointment_date) {
        filterQuery += `&appointment_date=eq.${encodeURIComponent(appointment_date)}`;
      }

      const supabaseUrl = `https://${supabaseProjectId}.supabase.co/rest/v1/appointments?${filterQuery}`;
      await fetch(supabaseUrl, {
        method: "DELETE",
        headers: {
          "apikey": supabaseAnonKey,
          "Authorization": `Bearer ${supabaseAnonKey}`
        }
      });
    } catch (err) {
      console.warn("Could not delete from Supabase, but successfully deleted from local backup store.");
    }

    return res.json({ success: true, message: "Appointment resolved and deleted cleanly." });
  });

  // API Route: Resolve TikTok video details
  app.get("/api/resolve", async (req, res) => {
    try {
      const tiktokUrl = req.query.url as string;
      if (!tiktokUrl) {
        return res.status(400).json({ success: false, error: "Missing TikTok URL parameter." });
      }

      // Query the TikWM public API
      const tikwmUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(tiktokUrl)}`;
      const response = await fetch(tikwmUrl);
      if (!response.ok) {
        throw new Error(`External API responded with status ${response.status}`);
      }

      const rawData = await response.json();
      return res.json(rawData);
    } catch (error: any) {
      console.error("Error resolving TikTok video:", error);
      return res.status(500).json({ 
        success: false, 
        error: "Failed to communicate with downloader server. Please try again later." 
      });
    }
  });

  // API Route: Download file (proxy stream to bypass CORS and force download dialog)
  app.get("/api/download", async (req, res) => {
    try {
      const fileUrl = req.query.url as string;
      const filename = (req.query.filename as string) || "swifttok-media";
      const format = (req.query.format as string) || "mp4";

      if (!fileUrl) {
        return res.status(400).send("Missing file URL.");
      }

      const response = await fetch(fileUrl);
      if (!response.ok) {
        throw new Error(`Media server responded with status ${response.status}`);
      }

      // Determine content structure and headers
      const contentType = format === "mp3" ? "audio/mpeg" : "video/mp4";
      const ext = format === "mp3" ? "mp3" : "mp4";
      
      // Clean up filename (replace spaces or unsafe characters)
      const sanitizedName = filename
        .replace(/[^a-zA-Z0-9_\-]/g, "_")
        .substring(0, 100);

      res.setHeader("Content-Disposition", `attachment; filename="${sanitizedName}.${ext}"`);
      res.setHeader("Content-Type", contentType);

      // Handle stream pipe (Node.js 18+ Response body is a ReadableStream)
      if (response.body) {
        const reader = response.body.getReader();
        
        // Write the stream chunk by chunk
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(value);
        }
        res.end();
      } else {
        // Fallback if no readable stream
        const buffer = await response.arrayBuffer();
        res.send(Buffer.from(buffer));
      }
    } catch (error: any) {
      console.error("Error proxying file download:", error);
      return res.status(500).send("Error downloading file from original server.");
    }
  });

  // Serve static files / Vite dev middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind to port 3000 and interface 0.0.0.0
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Downloader server running on port ${PORT}`);
  });
}

startServer();
