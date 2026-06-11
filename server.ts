import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON and URL-encoded body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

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
