import React, { useState, useEffect, useRef } from 'react';
import {
  Zap,
  Download,
  Check,
  Play,
  Menu,
  X,
  ChevronDown,
  Video,
  Music,
  Globe,
  Lock,
  Sparkles,
  Link2,
  Trash2,
  FileVideo,
  AlertCircle,
  Shield,
  Search,
  LogOut,
} from 'lucide-react';

export default function App() {
  // Navigation & Scroll
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Focus utility for Hero download
  const heroInputRef = useRef<HTMLInputElement>(null);

  // States for Hero Input Form
  const [heroInput, setHeroInput] = useState('');
  const [heroLoading, setHeroLoading] = useState(false);
  const [heroError, setHeroError] = useState('');
  const [heroResult, setHeroResult] = useState(false);
  const [heroResultData, setHeroResultData] = useState<any>(null);

  // States for Appointment Booking Form
  const [bookName, setBookName] = useState('');
  const [bookEmail, setBookEmail] = useState('');
  const [bookPhone, setBookPhone] = useState('');
  const [bookDate, setBookDate] = useState('');
  const [bookTime, setBookTime] = useState('');
  const [bookType, setBookType] = useState('API Integration');
  const [bookMessage, setBookMessage] = useState('');
  const [bookLoading, setBookLoading] = useState(false);
  const [bookError, setBookError] = useState('');
  const [bookSuccess, setBookSuccess] = useState(false);
  const [bookSuccessMsg, setBookSuccessMsg] = useState('');

  // States for CTA Banner Input Form
  const [ctaInput, setCtaInput] = useState('');
  const [ctaLoading, setCtaLoading] = useState(false);
  const [ctaError, setCtaError] = useState('');
  const [ctaResult, setCtaResult] = useState(false);
  const [ctaResultData, setCtaResultData] = useState<any>(null);

  // FAQ Accordion State (only one open at a time)
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // --- ADMIN PANEL SECURE CORE STATES & ACTIONS ---
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [isSetupState, setIsSetupState] = useState(false); // True if no admin has registered yet (single claimable slot)
  const [adminToken, setAdminToken] = useState<string | null>(() => localStorage.getItem('swifttok_admin_token'));
  const [adminLoggedInUser, setAdminLoggedInUser] = useState<string | null>(() => localStorage.getItem('swifttok_admin_user'));
  const [adminAuthError, setAdminAuthError] = useState('');
  const [adminAuthSuccess, setAdminAuthSuccess] = useState('');
  const [adminAuthLoading, setAdminAuthLoading] = useState(false);
  
  // Dashboard view states
  const [appointmentsList, setAppointmentsList] = useState<any[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [appointmentsError, setAppointmentsError] = useState('');
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  // Check setup status when opening the admin panel or starting
  const checkAdminSetupStatus = async () => {
    try {
      const response = await fetch('/api/admin/setup-status');
      const data = await response.json();
      if (response.ok) {
        setIsSetupState(!data.hasAdmin); // True if we need to let them register
      }
    } catch (err) {
      console.error("Failed to fetch admin setup status", err);
    }
  };

  // Fetch appointments
  const fetchAppointments = async (tokenOverride?: string) => {
    const token = tokenOverride || adminToken;
    if (!token) return;

    setAppointmentsLoading(true);
    setAppointmentsError('');
    try {
      const response = await fetch('/api/admin/appointments', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setAppointmentsList(data.appointments || []);
      } else {
        setAppointmentsError(data.error || "Failed to load booking history.");
      }
    } catch (err) {
      setAppointmentsError("Network error occurred while fetching booking history.");
    } finally {
      setAppointmentsLoading(false);
    }
  };

  // Handle first register (single slot claim)
  const handleAdminRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthError('');
    setAdminAuthSuccess('');
    
    if (!adminUsername.trim() || !adminPassword) {
      setAdminAuthError('Please fill out all fields.');
      return;
    }
    
    setAdminAuthLoading(true);
    try {
      const response = await fetch('/api/admin/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: adminUsername, password: adminPassword })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setAdminAuthSuccess(data.message || "Registration successful! You claimed the slot.");
        setIsSetupState(false); // Move immediately to login state
        setAdminPassword('');
      } else {
        setAdminAuthError(data.error || "The single admin registration slot is already taken.");
      }
    } catch (err) {
      setAdminAuthError("Network error occurred during registration flow.");
    } finally {
      setAdminAuthLoading(false);
    }
  };

  // Handle login
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthError('');
    setAdminAuthSuccess('');

    if (!adminUsername.trim() || !adminPassword) {
      setAdminAuthError('Please enter both username and password.');
      return;
    }

    setAdminAuthLoading(true);
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: adminUsername, password: adminPassword })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setAdminToken(data.token);
        setAdminLoggedInUser(data.username);
        localStorage.setItem('swifttok_admin_token', data.token);
        localStorage.setItem('swifttok_admin_user', data.username);
        setAdminPassword('');
        setAdminUsername('');
        fetchAppointments(data.token);
      } else {
        setAdminAuthError(data.error || "Incorrect credentials. Please try again.");
      }
    } catch (err) {
      setAdminAuthError("Network communication error during login.");
    } finally {
      setAdminAuthLoading(false);
    }
  };

  // Handle logout
  const handleAdminLogout = () => {
    setAdminToken(null);
    setAdminLoggedInUser(null);
    localStorage.removeItem('swifttok_admin_token');
    localStorage.removeItem('swifttok_admin_user');
    setAppointmentsList([]);
  };

  // Resolve booking (delete)
  const handleResolveAppointment = async (appt: any) => {
    if (!adminToken) return;
    const targetId = appt.id;
    setResolvingId(targetId || appt.email);

    try {
      const response = await fetch('/api/admin/appointments', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          id: appt.id,
          email: appt.email,
          appointment_date: appt.appointment_date
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setAppointmentsList(prev => prev.filter(item => 
          item.id !== targetId && item.email !== appt.email
        ));
      } else {
        alert(data.error || "Failed to resolve booking record.");
      }
    } catch (err) {
      alert("Failed to communicate with API resolver server.");
    } finally {
      setResolvingId(null);
    }
  };

  // Trigger check on state changes
  useEffect(() => {
    if (showAdminPanel) {
      checkAdminSetupStatus();
      if (adminToken) {
        fetchAppointments();
      }
    }
  }, [showAdminPanel]);

  // Dynamic Scroll Listener for Sticky Navbar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle booking submit
  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookError('');
    setBookSuccess(false);

    if (!bookName.trim() || !bookEmail.trim() || !bookDate || !bookTime) {
      setBookError("Please fill out all required fields (Name, Email, Date, and Time).");
      return;
    }

    setBookLoading(true);

    try {
      const response = await fetch('/api/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: bookName,
          email: bookEmail,
          phone: bookPhone,
          appointment_date: `${bookDate}T${bookTime}:00`,
          consultation_type: bookType,
          notes: bookMessage,
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setBookSuccess(true);
        setBookSuccessMsg(data.message || "Your appointment has been successfully scheduled!");
        // Reset form
        setBookName('');
        setBookEmail('');
        setBookPhone('');
        setBookDate('');
        setBookTime('');
        setBookType('API Integration');
        setBookMessage('');
      } else {
        setBookError(data.error || "Failed to book your appointment. Please make sure the 'appointments' table exists in Supabase.");
      }
    } catch (err: any) {
      setBookError("An error occurred while transmitting your booking. Please try again.");
    } finally {
      setBookLoading(false);
    }
  };

  // Smooth scroll handler
  const handleScrollTo = (id: string) => {
    setIsMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      // Offset for sticky navbar
      const yOffset = -80;
      const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // Focus hero input
  const handleStartDownloading = () => {
    setIsMobileMenuOpen(false);
    const heroSection = document.getElementById('hero');
    if (heroSection) {
      heroSection.scrollIntoView({ behavior: 'smooth' });
      // Add a slight delay for scroll completion before focusing
      setTimeout(() => {
        heroInputRef.current?.focus();
      }, 500);
    }
  };

  // Validate TikTok URL function
  const validateTikTokUrl = (url: string) => {
    if (!url.trim()) {
      return { isValid: false, message: 'Please enter a TikTok URL.' };
    }
    const cleanUrl = url.toLowerCase().trim();
    if (cleanUrl.includes('tiktok.com')) {
      return { isValid: true, message: '' };
    }
    return { isValid: false, message: 'Please enter a valid TikTok URL.' };
  };

  // Handle Hero Download Action
  const handleHeroDownloadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHeroError('');
    setHeroResult(false);
    setHeroResultData(null);

    const validation = validateTikTokUrl(heroInput);
    if (!validation.isValid) {
      setHeroError(validation.message);
      return;
    }

    setHeroLoading(true);
    try {
      const response = await fetch(`/api/resolve?url=${encodeURIComponent(heroInput)}`);
      if (!response.ok) {
        throw new Error("Resolver server responded with an error.");
      }
      const json = await response.json();
      if (json.code === 0 && json.data) {
        setHeroResultData(json.data);
        setHeroResult(true);
      } else {
        setHeroError(json.msg || "The TikTok video could not be resolved. Please make sure the link is correct and publicly accessible.");
      }
    } catch (err) {
      setHeroError("An error occurred while communicating with the media resolver. Please try again.");
    } finally {
      setHeroLoading(false);
    }
  };

  // Handle CTA Download Action
  const handleCtaDownloadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCtaError('');
    setCtaResult(false);
    setCtaResultData(null);

    const validation = validateTikTokUrl(ctaInput);
    if (!validation.isValid) {
      setCtaError(validation.message);
      return;
    }

    setCtaLoading(true);
    try {
      const response = await fetch(`/api/resolve?url=${encodeURIComponent(ctaInput)}`);
      if (!response.ok) {
        throw new Error("Resolver server responded with an error.");
      }
      const json = await response.json();
      if (json.code === 0 && json.data) {
        setCtaResultData(json.data);
        setCtaResult(true);
      } else {
        setCtaError(json.msg || "The TikTok video could not be resolved. Please make sure the link is correct and publicly accessible.");
      }
    } catch (err) {
      setCtaError("An error occurred while communicating with the media resolver. Please try again.");
    } finally {
      setCtaLoading(false);
    }
  };

  // Handle Action Triggered from Download Option Card
  const handleTriggerDownload = (mediaUrl: string, filename: string, format: string) => {
    if (!mediaUrl) {
      alert("Invalid file URL.");
      return;
    }
    const downloadUrl = `/api/download?url=${encodeURIComponent(mediaUrl)}&filename=${encodeURIComponent(filename)}&format=${format}`;
    window.location.href = downloadUrl;
  };

  // FAQ Data (6 items)
  const faqData = [
    {
      question: "Is SwiftTok free to use?",
      answer: "Yes, SwiftTok is 100% free with no hidden charges, premium paywalls, or limits on the number of downloads. You can save as many videos as you'd like without paying a single cent."
    },
    {
      question: "Do downloaded videos have a watermark?",
      answer: "No, all videos downloaded via SwiftTok are completely clean. Our engine bypasses and strips the official TikTok watermark, logos, and overlay graphics, leaving you with pristine, pure video files."
    },
    {
      question: "Can I download private TikTok videos?",
      answer: "No, SwiftTok only supports download of publicly shared videos. We strictly respect content creator privacy and copyright permissions, and do not bypass private profile restrictions."
    },
    {
      question: "Is it legal to download TikTok videos?",
      answer: "Yes, it is legal to download TikTok videos for personal offline viewing, research, and fair use. However, you should not re-upload, distribute, or commercialize other creators' work without absolute consent."
    },
    {
      question: "What devices and browsers are supported?",
      answer: "SwiftTok is fully compatible with all modern systems. It works natively on Chrome, Safari, Firefox, Edge, and iOS/Android mobile browsers without needing any app installations."
    },
    {
      question: "How do I download TikTok audio only?",
      answer: "Simply copy and paste your TikTok link, and click Download. Once the processing is complete, select the 'MP3 Audio' option from the result card to extract and download just the high-quality sound track."
    }
  ];

  // Features Data (6 cards)
  const features = [
    {
      title: "No Watermark",
      description: "Get completely clean MP4 files without any overlapping logos, banners, or system tags.",
      icon: <Sparkles className="w-6 h-6 text-brand-primary" />,
    },
    {
      title: "HD Quality",
      description: "Save and preview TikTok videos in the highest authentic resolutions (up to 1080p full HD).",
      icon: <Video className="w-6 h-6 text-brand-primary" />,
    },
    {
      title: "Fast & Free",
      description: "Bypass waiting queues, registration models, and daily caps with completely unlimited speeds.",
      icon: <Zap className="w-6 h-6 text-brand-primary" />,
    },
    {
      title: "All Devices",
      description: "Optimized response scales perfectly across mobiles, tablets, MacBooks, and PCs alike.",
      icon: <Globe className="w-6 h-6 text-brand-primary" />,
    },
    {
      title: "Multiple Formats",
      description: "Extract directly to crystal-clear high bitrate MP3 audios or standard high-definition formats.",
      icon: <Music className="w-6 h-6 text-brand-primary" />,
    },
    {
      title: "Private & Secure",
      description: "We strictly value absolute anonymity. No downloads or user tracking logs are ever preserved.",
      icon: <Lock className="w-6 h-6 text-brand-primary" />,
    }
  ];

  // How It Works Steps
  const steps = [
    {
      id: "01",
      title: "Paste Link",
      description: "Copy the TikTok video URL directly from your browser or native mobile account application.",
      icon: <Link2 className="w-6 h-6" />,
    },
    {
      id: "02",
      title: "Click Download",
      description: "Paste the URL link into our input engine bar above and click the brilliant Blue button.",
      icon: <Zap className="w-6 h-6" />,
    },
    {
      id: "03",
      title: "Save Your Video",
      description: "Pick your favorite resolution (HD, SD, or pure MP3 Music audio) and download it instantly.",
      icon: <Download className="w-6 h-6" />,
    }
  ];

  // Supported Formats Grid (3 cards)
  const formats = [
    {
      title: "MP4 HD (1080p)",
      badge: "Highest Quality",
      description: "Full resolution video with spatial multi-channel audio tracks enabled.",
      advantages: ["Crisp presentation", "Best for TVs & screens", "Original source file quality"],
      actionLabel: "Format Option 1"
    },
    {
      title: "MP4 SD (480p)",
      badge: "Smaller Size",
      description: "Lighter presentation layout built for optimal compression and rapid network transfer.",
      advantages: ["Data saver", "Faster transfer speeds", "Perfect for quick storage"],
      actionLabel: "Format Option 2"
    },
    {
      title: "MP3 Audio",
      badge: "Audio Extract",
      description: "Strip visual canvases to download pristine audio soundtracks in high fidelity bitrate.",
      advantages: ["Bypasses visual frames", "Perfect for original music", "Super light download sizes"],
      actionLabel: "Format Option 3"
    }
  ];

  return (
    <div className="min-h-screen bg-white text-brand-dark flex flex-col font-sans smooth-scroll antialiased selection:bg-brand-bglight selection:text-brand-primary">
      
      {/* SECTION 1: NAVBAR */}
      <header 
        id="navbar-header"
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
          isScrolled 
            ? 'bg-white/95 backdrop-blur-md py-4 border-b border-brand-border shadow-sm' 
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          
          {/* Logo */}
          <div 
            id="nav-logo"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="bg-brand-primary hover:bg-brand-darkblue p-2 rounded-xl transition-colors shadow-md shadow-brand-primary/25">
              <Zap className="w-5 h-5 text-white animate-pulse" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-brand-dark flex items-center">
              Swift<span className="text-brand-primary">Tok</span>
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <nav id="desktop-nav" className="hidden md:flex items-center gap-8 font-semibold">
            <button 
              id="lnk-how-it-works"
              onClick={() => handleScrollTo('how-it-works')} 
              className="text-brand-muted hover:text-brand-primary transition-colors duration-200 cursor-pointer text-sm lg:text-base"
            >
              How It Works
            </button>
            <button 
              id="lnk-features"
              onClick={() => handleScrollTo('features')} 
              className="text-brand-muted hover:text-brand-primary transition-colors duration-200 cursor-pointer text-sm lg:text-base"
            >
              Features
            </button>
            <button 
              id="lnk-faq"
              onClick={() => handleScrollTo('faq')} 
              className="text-brand-muted hover:text-brand-primary transition-colors duration-200 cursor-pointer text-sm lg:text-base"
            >
              FAQ
            </button>
            <button 
              id="lnk-about"
              onClick={() => handleScrollTo('about')} 
              className="text-brand-muted hover:text-brand-primary transition-colors duration-200 cursor-pointer text-sm lg:text-base"
            >
              About
            </button>
          </nav>

          {/* Desktop CTA Action Button */}
          <div id="desktop-cta" className="hidden md:block">
            <button
              id="btn-nav-cta"
              onClick={handleStartDownloading}
              className="bg-brand-primary hover:bg-brand-darkblue text-white hover:shadow-lg hover:shadow-brand-primary/20 font-bold px-6 py-2.5 rounded-full transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer text-sm"
            >
              Start Downloading
            </button>
          </div>

          {/* Mobile Hamburger toggle */}
          <div id="mobile-toggle" className="md:hidden flex items-center">
            <button
              id="btn-hamburger"
              aria-label="Toggle Menu"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-brand-dark bg-brand-bglight hover:bg-brand-border p-2 rounded-xl transition-colors cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown Menu */}
        {isMobileMenuOpen && (
          <div id="mobile-dropdown-menu" className="md:hidden bg-white border-t border-brand-border animate-in slide-in-from-top duration-300">
            <div className="px-4 pt-4 pb-6 space-y-4 shadow-xl flex flex-col font-medium">
              <button 
                id="mob-lnk-how-it-works"
                onClick={() => handleScrollTo('how-it-works')} 
                className="text-left py-2 px-4 hover:bg-brand-bglight rounded-lg text-brand-dark hover:text-brand-primary transition-colors"
              >
                How It Works
              </button>
              <button 
                id="mob-lnk-features"
                onClick={() => handleScrollTo('features')} 
                className="text-left py-2 px-4 hover:bg-brand-bglight rounded-lg text-brand-dark hover:text-brand-primary transition-colors"
              >
                Features
              </button>
              <button 
                id="mob-lnk-faq"
                onClick={() => handleScrollTo('faq')} 
                className="text-left py-2 px-4 hover:bg-brand-bglight rounded-lg text-brand-dark hover:text-brand-primary transition-colors"
              >
                FAQ
              </button>
              <button 
                id="mob-lnk-about"
                onClick={() => handleScrollTo('about')} 
                className="text-left py-2 px-4 hover:bg-brand-bglight rounded-lg text-brand-dark hover:text-brand-primary transition-colors"
              >
                About
              </button>
              <div className="pt-2 border-t border-brand-border">
                <button
                  id="mob-btn-nav-cta"
                  onClick={handleStartDownloading}
                  className="w-full bg-brand-primary text-white font-bold py-3 px-4 rounded-xl shadow-md shadow-brand-primary/20 hover:bg-brand-darkblue transition-colors text-center block"
                >
                  Start Downloading
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-grow pt-24">
        
        {/* SECTION 2: HERO SECTION */}
        <section 
          id="hero" 
          className="relative bg-gradient-to-b from-brand-bglight via-brand-bglight/50 to-white pt-12 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden"
        >
          {/* Decorative subtle ambient graphics */}
          <div className="absolute top-20 right-[-10%] w-72 h-72 rounded-full bg-brand-primary/5 blur-3xl -z-10" />
          <div className="absolute bottom-10 left-[-5%] w-80 h-80 rounded-full bg-brand-darkblue/5 blur-3xl -z-10" />

          <div className="max-w-4xl mx-auto text-center relative z-10">
            {/* Tagline */}
            <div className="inline-flex items-center gap-1.5 bg-brand-primary/10 text-brand-primary px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold tracking-wide uppercase mb-6 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
              TikTok Video Downloader Platform
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-brand-dark leading-none max-w-3xl mx-auto">
              Download TikTok Videos <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-darkblue">in Seconds</span>
            </h1>

            {/* Subheadline */}
            <p className="mt-6 text-base sm:text-lg md:text-xl text-brand-muted font-normal max-w-2xl mx-auto">
              No watermark. No login. No limits. Just paste the link and go.
            </p>

            {/* URL Input Form Card */}
            <div className="mt-10 max-w-3xl mx-auto">
              <form 
                id="hero-download-form"
                onSubmit={handleHeroDownloadSubmit}
                className="bg-white p-2.5 rounded-xl sm:rounded-2xl border border-brand-border shadow-xl shadow-brand-primary/5 flex flex-col sm:flex-row gap-3 items-stretch relative"
              >
                <div className="flex-grow flex items-center px-3 gap-2 border border-transparent focus-within:border-brand-primary/30 rounded-xl transition-all duration-300">
                  <Link2 className="w-5 h-5 text-brand-muted shrink-0" />
                  <input
                    id="hero-url-input"
                    ref={heroInputRef}
                    type="text"
                    value={heroInput}
                    onChange={(e) => {
                      setHeroInput(e.target.value);
                      if (e.target.value.trim()) setHeroError('');
                    }}
                    placeholder="Paste TikTok video link here…"
                    className="w-full py-4 text-brand-dark placeholder-brand-muted/70 font-semibold focus:outline-none text-sm sm:text-base"
                    disabled={heroLoading}
                  />
                  {heroInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setHeroInput('');
                        setHeroError('');
                        setHeroResult(false);
                      }}
                      className="text-brand-muted hover:text-brand-primary p-1.5 rounded-full hover:bg-brand-bglight transition-colors"
                      id="clear-hero-input"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={heroLoading}
                  id="btn-hero-submit"
                  className="bg-brand-primary hover:bg-brand-darkblue text-white font-bold px-8 py-4 rounded-xl sm:rounded-xl transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-brand-primary/25 disabled:opacity-85 shrink-0 cursor-pointer"
                >
                  {heroLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-5 h-5" />
                      <span>Download</span>
                    </>
                  )}
                </button>
              </form>

              {/* Inline Hero Error Statement */}
              {heroError && (
                <div id="hero-error-indicator" className="mt-3 flex items-center gap-2 text-red-500 font-bold text-sm bg-red-50 p-3 rounded-lg border border-red-200 animate-in fade-in duration-350 text-left">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{heroError}</span>
                </div>
              )}

              {/* REAL RESULT PANEL (HERO) */}
              {heroResult && heroResultData && !heroLoading && (
                <div 
                  id="hero-result-panel"
                  className="mt-6 bg-white border border-brand-border p-5 rounded-2xl shadow-xl text-left animate-in zoom-in-95 duration-300 md:flex gap-6 items-center"
                >
                  {/* Thumbnail Cover */}
                  <div className="relative w-full md:w-32 h-32 bg-brand-muted/10 rounded-xl overflow-hidden border border-brand-border shrink-0 select-none">
                    {heroResultData.cover ? (
                      <img 
                        src={heroResultData.cover} 
                        referrerPolicy="no-referrer" 
                        alt="TikTok Video Thumbnail" 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <Play className="w-12 h-12 text-brand-muted/40 animate-pulse" />
                    )}
                    <span className="absolute bottom-2 right-2 bg-brand-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                      HD Ready
                    </span>
                  </div>

                  <div className="mt-4 md:mt-0 flex-grow min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Video Ready For Download
                      </span>
                      {heroResultData.author?.nickname && (
                        <span className="text-xs text-brand-muted font-bold truncate">
                          by @{heroResultData.author.unique_id || heroResultData.author.nickname}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-base sm:text-lg font-bold text-brand-dark truncate pr-4">
                      {heroResultData.title || "TikTok Video"}
                    </h3>
                    <p className="text-xs sm:text-sm text-brand-muted font-normal mt-1 truncate">
                      Source: {heroInput}
                    </p>

                    {/* Action Download Triggers */}
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        onClick={() => handleTriggerDownload(heroResultData.hdplay || heroResultData.play, heroResultData.title || 'video', 'mp4')}
                        className="bg-brand-primary hover:bg-brand-darkblue text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 shadow-sm hover:shadow transition-colors cursor-pointer"
                        id="btn-hero-dl-mp4-hd"
                        title="Download HD video without watermark"
                      >
                        <Video className="w-3.5 h-3.5" />
                        Download MP4 HD
                      </button>
                      <button
                        onClick={() => handleTriggerDownload(heroResultData.play, heroResultData.title || 'video', 'mp4')}
                        className="bg-brand-bglight hover:bg-brand-border text-brand-primary font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        id="btn-hero-dl-mp4-sd"
                        title="Download SD video without watermark"
                      >
                        <FileVideo className="w-3.5 h-3.5" />
                        Download MP4 SD
                      </button>
                      <button
                        onClick={() => handleTriggerDownload(heroResultData.music, heroResultData.title || 'audio', 'mp3')}
                        className="bg-brand-bglight hover:bg-brand-border text-brand-primary font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        id="btn-hero-dl-mp3"
                        title="Download extracted MP3 audio track"
                      >
                        <Music className="w-3.5 h-3.5" />
                        Download MP3 Audio
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Below input: small trust badges */}
            <div id="hero-trust-badges" className="mt-8 flex flex-wrap justify-center items-center gap-y-3 gap-x-6 text-brand-muted font-semibold text-sm">
              <span className="flex items-center gap-1.5 bg-white/65 px-3 py-1 rounded-full border border-brand-border/40">
                <Check className="w-4 h-4 text-brand-primary" /> ✓ Free
              </span>
              <span className="flex items-center gap-1.5 bg-white/65 px-3 py-1 rounded-full border border-brand-border/40">
                <Check className="w-4 h-4 text-brand-primary" /> ✓ No Watermark
              </span>
              <span className="flex items-center gap-1.5 bg-white/65 px-3 py-1 rounded-full border border-brand-border/40">
                <Check className="w-4 h-4 text-brand-primary" /> ✓ HD Quality
              </span>
              <span className="flex items-center gap-1.5 bg-white/65 px-3 py-1 rounded-full border border-brand-border/40">
                <Check className="w-4 h-4 text-brand-primary" /> ✓ No Login Required
              </span>
            </div>
          </div>
        </section>

        {/* SECTION 3: HOW IT WORKS */}
        <section id="how-it-works" className="py-24 bg-white border-t border-brand-border/40 Scroll-mt-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header Title */}
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-dark">
                How It Works
              </h2>
              <p className="mt-4 text-base sm:text-lg text-brand-muted">
                Follow these three incredibly simple steps to download any TikTok video instantly.
              </p>
            </div>

            {/* Horizontal Steps */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              {/* Connector lines behind steps (desktop only) */}
              <div className="hidden md:block absolute top-1/2 left-[15%] right-[15%] h-0.5 bg-brand-border -translate-y-9 -z-10" />

              {steps.map((step, index) => (
                <div 
                  key={index} 
                  id={`step-${step.id}`}
                  className="bg-white border border-brand-border/75 p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative class-step-card flex flex-col items-center text-center"
                >
                  {/* Step ID top badge */}
                  <span className="absolute top-4 right-4 text-sm font-extrabold text-brand-primary/40 tracking-wider">
                    STEP {step.id}
                  </span>

                  {/* Icon Frame */}
                  <div className="w-14 h-14 rounded-full bg-brand-bglight text-brand-primary flex items-center justify-center mb-6 shadow-inner">
                    {step.icon}
                  </div>

                  {/* Step Info */}
                  <h3 className="text-xl font-bold text-brand-dark">{step.title}</h3>
                  <p className="mt-3 text-sm text-brand-muted font-normal leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: FEATURES */}
        <section id="features" className="py-24 bg-brand-bglight/30 border-t border-b border-brand-border/50 Scroll-mt-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Title Header */}
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-dark">
                Why Choose SwiftTok?
              </h2>
              <p className="mt-4 text-base sm:text-lg text-brand-muted">
                We provide the smartest and fastest high-definition media tools with premium standards of security.
              </p>
            </div>

            {/* 6-Card Grid */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feat, index) => (
                <div 
                  key={index} 
                  id={`feature-card-${index}`}
                  className="bg-white border border-brand-border/80 p-7 rounded-2xl hover:border-brand-primary/35 hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-primary/[0.02] transition-all duration-300"
                >
                  <div className="w-12 h-12 bg-brand-bglight rounded-xl flex items-center justify-center mb-5 shrink-0 shadow-sm">
                    {feat.icon}
                  </div>
                  <h3 className="text-lg font-bold text-brand-dark">{feat.title}</h3>
                  <p className="mt-2 text-sm text-brand-muted leading-relaxed font-normal">
                    {feat.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 5: SUPPORTED FORMATS */}
        <section id="formats" className="py-24 bg-white Scroll-mt-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Title */}
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-dark">
                What Can You Download?
              </h2>
              <p className="mt-4 text-base sm:text-lg text-brand-muted">
                Our platform automatically extracts and presents multiple conversion outputs.
              </p>
            </div>

            {/* 3 format cards side by side */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {formats.map((fmt, index) => (
                <div 
                  key={index} 
                  id={`format-card-${index}`}
                  className="bg-white border-t-4 border-brand-primary border-l border-r border-b border-brand-border rounded-xl p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    {/* Badge */}
                    <span className="bg-brand-bglight text-brand-primary text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                      {fmt.badge}
                    </span>

                    {/* Title */}
                    <h3 className="mt-4 text-xl font-bold text-brand-dark">
                      {fmt.title}
                    </h3>

                    {/* Description */}
                    <p className="mt-3 text-sm text-brand-muted font-normal leading-relaxed">
                      {fmt.description}
                    </p>

                    {/* Visual separation */}
                    <div className="my-6 border-b border-brand-border/50" />

                    {/* Advantages List */}
                    <ul className="space-y-2.5">
                      {fmt.advantages.map((adv, adIndex) => (
                        <li key={adIndex} className="flex items-center gap-2 text-sm text-brand-dark font-medium">
                          <Check className="w-4 h-4 text-brand-primary shrink-0" />
                          <span>{adv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Actions / Info */}
                  <div className="mt-8">
                    <button 
                      onClick={handleStartDownloading}
                      className="w-full text-center py-2.5 rounded-lg bg-brand-bglight text-brand-primary font-bold text-sm hover:bg-brand-primary hover:text-white transition-all cursor-pointer"
                    >
                      Use Video Downloader
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: FAQ (ACCORDION) */}
        <section id="faq" className="py-24 bg-brand-bglight/25 border-t border-b border-brand-border/60 Scroll-mt-6">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            {/* Title */}
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-dark">
                Frequently Asked Questions
              </h2>
              <p className="mt-4 text-base sm:text-lg text-brand-muted font-normal">
                Have questions about our service? Here are the open answers.
              </p>
            </div>

            {/* 6 accordion items */}
            <div className="space-y-4">
              {faqData.map((item, index) => {
                const isOpen = activeFaq === index;
                return (
                  <div 
                    key={index}
                    id={`faq-item-${index}`}
                    className="bg-white border border-brand-border rounded-xl overflow-hidden transition-shadow shadow-sm hover:shadow"
                  >
                    {/* Accordion header button */}
                    <button
                      onClick={() => setActiveFaq(isOpen ? null : index)}
                      className="w-full text-left py-5 px-6 flex justify-between items-center bg-white hover:bg-brand-bglight/30 transition-colors font-bold text-base text-brand-dark focus:outline-none cursor-pointer"
                      id={`btn-faq-trigger-${index}`}
                    >
                      <span>{item.question}</span>
                      <ChevronDown 
                        className={`w-5 h-5 text-brand-primary shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-brand-darkblue' : ''
                        }`} 
                      />
                    </button>

                    {/* Accordion content frame */}
                    <div 
                      id={`faq-answer-${index}`}
                      className={`grid transition-all duration-300 ease-in-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-6 pb-5 pt-1 text-sm sm:text-base text-brand-muted leading-relaxed font-normal border-t border-brand-border/20 bg-brand-bglight/5">
                          {item.answer}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 7: ABOUT / TRUST SECTION */}
        <section id="about" className="py-24 bg-white Scroll-mt-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Brief Column */}
              <div id="about-info-panel" className="lg:col-span-7 space-y-6">
                <div className="inline-block bg-brand-primary/10 text-brand-primary px-3 py-1 rounded-full text-xs font-extrabold tracking-wider uppercase">
                  Our Mission
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-dark">
                  Built for Speed. Built for You.
                </h2>
                <p className="text-brand-muted text-base sm:text-lg leading-relaxed font-normal">
                  SwiftTok was created by media professionals to solve the complexity of saving high-quality content clips for personal presentation, analytical reference, and raw educational curation. We believe in keeping data downloading instant, lightweight, and completely decentralized.
                </p>
                <p className="text-brand-muted text-sm sm:text-base leading-relaxed font-normal">
                  We never require your credentials, passcodes, or account integrations, securing total anonymity relative to online tracking parameters. Enjoy premium features offline anywhere, anytime.
                </p>
              </div>

              {/* Stats Highlight Bar */}
              <div id="about-stats-container" className="lg:col-span-5 bg-brand-bglight border border-brand-border rounded-2xl p-8 relative overflow-hidden flex flex-col justify-center">
                <div className="space-y-8 relative z-10">
                  <div className="flex items-center gap-5">
                    <div className="bg-brand-primary text-white text-3xl font-extrabold px-5 py-3 rounded-xl shadow-lg shadow-brand-primary/25 font-mono">
                      10M+
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-brand-dark">Downloads File Curated</h4>
                      <p className="text-sm text-brand-muted">Successful anonymous processes executed globally.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="bg-brand-primary text-white text-3xl font-extrabold px-5 py-3 rounded-xl shadow-lg shadow-brand-primary/25 font-mono">
                      99.9%
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-brand-dark">Uptime Availability</h4>
                      <p className="text-sm text-brand-muted">Our smart mirror servers strip watermark clips 24/7.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="bg-brand-primary text-white text-3xl font-extrabold px-5 py-3 rounded-xl shadow-lg shadow-brand-primary/25 font-mono">
                      0
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-brand-dark">Intrusive Ads, Ever</h4>
                      <p className="text-sm text-brand-muted">No cookie gateways or complex promotional popups.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 8: SECOND CTA BANNER */}
        <section 
          id="second-newsletter-banner" 
          className="mx-4 sm:mx-6 lg:mx-8 mb-24 bg-brand-primary text-white rounded-3xl p-8 sm:p-12 md:p-16 text-center shadow-xl shadow-brand-primary/20 relative overflow-hidden"
        >
          {/* Subtle background circles for architectural beauty */}
          <div className="absolute top-[-50%] right-[-10%] w-96 h-96 rounded-full bg-white/5 blur-2xl pointer-events-none" />
          <div className="absolute bottom-[-50%] left-[-10%] w-96 h-96 rounded-full bg-brand-darkblue/30 blur-2xl pointer-events-none" />
          
          <div className="max-w-3xl mx-auto relative z-10">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-none">
              Ready to Save Your Favorite Videos?
            </h2>
            <p className="mt-4 text-sm sm:text-base md:text-lg text-brand-bglight/90 font-medium">
              No account needed. Just paste and download.
            </p>

            {/* Repeated URL input bar & Download button */}
            <div className="mt-10">
              <form 
                id="cta-download-form"
                onSubmit={handleCtaDownloadSubmit}
                className="bg-white p-2 sm:p-2.5 rounded-xl sm:rounded-2xl shadow-lg flex flex-col sm:flex-row gap-2.5 items-stretch text-left"
              >
                <div className="flex-grow flex items-center px-3 gap-2">
                  <Link2 className="w-5 h-5 text-brand-muted shrink-0" />
                  <input
                    id="cta-url-input"
                    type="text"
                    value={ctaInput}
                    onChange={(e) => {
                      setCtaInput(e.target.value);
                      if (e.target.value.trim()) setCtaError('');
                    }}
                    placeholder="Paste TikTok video link here…"
                    className="w-full py-3.5 text-brand-dark placeholder-brand-muted/70 font-semibold focus:outline-none text-sm sm:text-base bg-transparent"
                    disabled={ctaLoading}
                  />
                  {ctaInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setCtaInput('');
                        setCtaError('');
                        setCtaResult(false);
                      }}
                      className="text-brand-muted hover:text-brand-primary p-1.5 rounded-full hover:bg-brand-bglight transition-colors"
                      id="clear-cta-input"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={ctaLoading}
                  id="btn-cta-submit"
                  className="bg-brand-dark hover:bg-brand-dark/95 text-white font-bold px-8 py-3.5 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-85 cursor-pointer shrink-0"
                >
                  {ctaLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-5 h-5" />
                      <span>Download</span>
                    </>
                  )}
                </button>
              </form>

              {/* Inline CTA Error Statement */}
              {ctaError && (
                <div id="cta-error-indicator" className="mt-3 flex items-center gap-2 text-white font-bold text-sm bg-red-600/90 p-3 rounded-lg border border-red-500 animate-in fade-in duration-350 text-left">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{ctaError}</span>
                </div>
              )}

              {/* REAL RESULT PANEL (CTA BANNER) */}
              {ctaResult && ctaResultData && !ctaLoading && (
                <div 
                  id="cta-result-panel"
                  className="mt-6 bg-white border border-brand-border p-5 rounded-2xl shadow-xl text-left text-brand-dark animate-in zoom-in-95 duration-300 md:flex gap-6 items-center"
                >
                  {/* Thumbnail Cover */}
                  <div className="relative w-full md:w-36 h-36 md:h-24 bg-brand-muted/10 rounded-xl overflow-hidden border border-brand-border shrink-0 select-none">
                    {ctaResultData.cover ? (
                      <img 
                        src={ctaResultData.cover} 
                        referrerPolicy="no-referrer" 
                        alt="TikTok Video Thumbnail" 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <Play className="w-9 h-9 text-brand-muted/40 animate-pulse" />
                    )}
                    <span className="absolute bottom-1 right-1 bg-brand-primary text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow">
                      HD Ready
                    </span>
                  </div>

                  <div className="mt-4 md:mt-0 flex-grow min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="bg-emerald-100 text-emerald-800 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 inline-flex">
                        <Check className="w-3 h-3" /> Video Processed
                      </span>
                      {ctaResultData.author?.nickname && (
                        <span className="text-xs text-brand-muted font-bold truncate">
                          by @{ctaResultData.author.unique_id || ctaResultData.author.nickname}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-sm sm:text-base font-bold text-brand-dark truncate max-w-sm pr-4">
                      {ctaResultData.title || "TikTok Video"}
                    </h3>
                    <p className="text-xs text-brand-muted font-normal truncate">
                      Source: {ctaInput}
                    </p>

                    {/* Action Download Triggers */}
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      <button
                        onClick={() => handleTriggerDownload(ctaResultData.hdplay || ctaResultData.play, ctaResultData.title || 'video', 'mp4')}
                        className="bg-brand-primary hover:bg-brand-darkblue text-white font-bold text-[11px] px-3.5 py-2 rounded-lg flex items-center gap-1 cursor-pointer"
                        id="btn-cta-dl-mp4-hd"
                        title="Download HD video without watermark"
                      >
                        <Video className="w-3 h-3" />
                        Download HD
                      </button>
                      <button
                        onClick={() => handleTriggerDownload(ctaResultData.play, ctaResultData.title || 'video', 'mp4')}
                        className="bg-brand-bglight hover:bg-brand-border text-brand-primary font-bold text-[11px] px-3.5 py-2 rounded-lg flex items-center gap-1 cursor-pointer"
                        id="btn-cta-dl-mp4-sd"
                        title="Download SD video without watermark"
                      >
                        <FileVideo className="w-3 h-3" />
                        Download SD
                      </button>
                      <button
                        onClick={() => handleTriggerDownload(ctaResultData.music, ctaResultData.title || 'audio', 'mp3')}
                        className="bg-brand-bglight hover:bg-brand-border text-brand-primary font-bold text-[11px] px-3.5 py-2 rounded-lg flex items-center gap-1 cursor-pointer"
                        id="btn-cta-dl-mp3"
                        title="Download extracted MP3 audio track"
                      >
                        <Music className="w-3 h-3" />
                        Download MP3 Audio
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Booking section removed */}
      </main>

      {/* SECTION 9: FOOTER */}
      <footer id="footer-section" className="bg-brand-dark text-white border-t border-brand-border/10 pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-12">
            
            {/* Logo + Tagline Column */}
            <div id="footer-brand-col" className="lg:col-span-4 space-y-4">
              <div 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
                className="flex items-center gap-2 cursor-pointer inline-flex group"
              >
                <div className="bg-brand-primary p-2 rounded-xl">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <span className="text-2xl font-black tracking-tight text-white">
                  Swift<span className="text-brand-primary">Tok</span>
                </span>
              </div>
              <p className="text-brand-muted text-sm leading-relaxed font-medium">
                SwiftTok is a high-speed online video utility helping users strip official social watermarks and back up favorite creative clips instantly.
              </p>
            </div>

            {/* Navigation Column */}
            <div id="footer-nav-col" className="lg:col-span-2 space-y-4">
              <h4 className="text-sm font-bold tracking-wider text-brand-bglight uppercase">Navigation</h4>
              <ul className="space-y-2.5 text-sm font-medium text-brand-muted">
                <li>
                  <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-white transition-colors cursor-pointer">
                    Home
                  </button>
                </li>
                <li>
                  <button onClick={() => handleScrollTo('how-it-works')} className="hover:text-white transition-colors cursor-pointer">
                    How It Works
                  </button>
                </li>
                <li>
                  <button onClick={() => handleScrollTo('features')} className="hover:text-white transition-colors cursor-pointer">
                    Why Choose Us
                  </button>
                </li>
                <li>
                  <button onClick={() => handleScrollTo('faq')} className="hover:text-white transition-colors cursor-pointer">
                    FAQs
                  </button>
                </li>
              </ul>
            </div>

            {/* Legal Column */}
            <div id="footer-legal-col" className="lg:col-span-3 space-y-4">
              <h4 className="text-sm font-bold tracking-wider text-brand-bglight uppercase">Legal</h4>
              <ul className="space-y-2.5 text-sm font-medium text-brand-muted">
                <li>
                  <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">DMCA Compliance Notice</a>
                </li>
                <li className="pt-2 border-t border-white/5">
                  <button 
                    onClick={() => setShowAdminPanel(true)} 
                    className="hover:text-brand-primary text-brand-muted/70 flex items-center gap-1.5 transition-colors cursor-pointer text-xs font-bold uppercase tracking-wider text-left bg-transparent border-none p-0"
                    title="Access secure admin control panel"
                  >
                    <Shield className="w-3.5 h-3.5 text-brand-primary" /> Admin Portal
                  </button>
                </li>
              </ul>
            </div>

            {/* Social/Contact Column */}
            <div id="footer-contact-col" className="lg:col-span-3 space-y-4">
              <h4 className="text-sm font-bold tracking-wider text-brand-bglight uppercase">Contact Support</h4>
              <p className="text-brand-muted text-sm leading-relaxed font-medium">
                Have inquiries? Send directly to: <br />
                <a href="mailto:support@swifttok.io" className="text-brand-primary hover:underline font-bold">
                  support@swifttok.io
                </a>
              </p>
              
              {/* Social icons */}
              <div className="flex gap-3 pt-2">
                <a 
                  href="#" 
                  aria-label="X (formerly Twitter)"
                  className="w-10 h-10 bg-white/5 border border-white/10 hover:border-brand-primary hover:bg-brand-primary/20 hover:text-brand-primary flex items-center justify-center rounded-xl transition-all duration-200 text-brand-muted"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                <a 
                  href="#" 
                  aria-label="Instagram"
                  className="w-10 h-10 bg-white/5 border border-white/10 hover:border-brand-primary hover:bg-brand-primary/20 hover:text-brand-primary flex items-center justify-center rounded-xl transition-all duration-200 text-brand-muted"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Copyright bar */}
          <div className="pt-8 border-t border-brand-border/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-semibold text-brand-muted text-center sm:text-left">
            <span>
              &copy; 2025 SwiftTok. All rights reserved. Registered utility.
            </span>
            <span className="max-w-md">
              Not affiliated with TikTok, ByteDance Ltd., mobile application systems, or any of their licensed partners.
            </span>
          </div>

        </div>
      </footer>

      {/* SECTION 10: ADMIN PANEL SECURE DIALOG OVERLAY */}
      {showAdminPanel && (
        <div id="admin-panel-overlay" className="fixed inset-0 z-50 bg-brand-dark/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-brand-border h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
            
            {/* Header branding / metadata banner */}
            <div className="bg-brand-dark text-white p-5 px-6 flex items-center justify-between border-b border-brand-border/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-brand-primary/20 text-brand-primary rounded-xl">
                  <Shield className="w-5 h-5 text-brand-primary" />
                </div>
                <div className="text-left">
                  <h3 className="font-extrabold text-base sm:text-lg tracking-tight text-white leading-none">Security Terminal Console</h3>
                  <span className="text-[10px] text-brand-muted uppercase font-bold tracking-widest mt-1 block">Control Panel & Sync Inspector</span>
                </div>
              </div>
              
              <button 
                onClick={() => {
                  setShowAdminPanel(false);
                  setAdminAuthError('');
                  setAdminAuthSuccess('');
                }}
                className="w-9 h-9 bg-white/5 hover:bg-white/15 border border-white/10 rounded-full flex items-center justify-center transition-all cursor-pointer text-white/85 hover:text-white"
                id="btn-close-admin-panel"
                title="Exit terminal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Inner Dashboard Core Body Scrollable wrapper */}
            <div className="flex-grow overflow-y-auto min-h-0 bg-brand-bglight/55">
              
              {/* Conditional state A: Authentication view */}
              {!adminToken ? (
                <div className="max-w-md mx-auto py-16 px-4 space-y-6 text-left">
                  <div className="bg-white p-6 sm:p-8 rounded-3xl border border-brand-border shadow-xl space-y-5">
                    
                    <div>
                      <div className="w-12 h-12 bg-brand-primary/10 text-brand-primary rounded-2xl flex items-center justify-center mb-4">
                        <Lock className="w-6 h-6 text-brand-primary" />
                      </div>
                      <h4 className="text-xl font-bold text-brand-dark tracking-tight">
                        {isSetupState ? "Create Your Admin Slot" : "Administrator Sign In"}
                      </h4>
                      <p className="text-xs text-brand-muted mt-1 font-medium leading-relaxed">
                        {isSetupState 
                          ? "Single slot deployment detected: set the server-side credentials. Once created, nobody else can register." 
                          : "Enter authorized secure logins to inspect verified client appointment entries."}
                      </p>
                    </div>

                    {adminAuthSuccess && (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-xs font-semibold animate-in slide-in-from-top-1">
                        {adminAuthSuccess}
                      </div>
                    )}

                    {adminAuthError && (
                      <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-3 text-xs font-semibold animate-in slide-in-from-top-1">
                        {adminAuthError}
                      </div>
                    )}

                    <form onSubmit={isSetupState ? handleAdminRegister : handleAdminLogin} className="space-y-4">
                      <div className="space-y-1.5 font-sans">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-brand-dark block">Admin Username</label>
                        <input 
                          type="text" 
                          required
                          value={adminUsername}
                          onChange={(e) => setAdminUsername(e.target.value)}
                          placeholder="e.g. admin"
                          className="w-full bg-slate-50 border border-brand-border/75 text-sm p-3 rounded-xl focus:bg-white outline-none focus:border-brand-primary font-semibold text-brand-dark" 
                        />
                      </div>

                      <div className="space-y-1.5 font-sans">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-brand-dark block">Secure Password</label>
                        <input 
                          type="password" 
                          required
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-50 border border-brand-border/75 text-sm p-3 rounded-xl focus:bg-white outline-none focus:border-brand-primary font-semibold text-brand-dark" 
                        />
                      </div>

                      <button 
                        type="submit" 
                        disabled={adminAuthLoading}
                        className="w-full bg-brand-primary hover:bg-brand-darkblue text-white font-bold p-3.5 rounded-xl text-xs sm:text-sm tracking-wide transition-all shadow-md shadow-brand-primary/10 flex items-center justify-center gap-2 cursor-pointer disabled:bg-brand-primary/60 outline-none"
                      >
                        {adminAuthLoading ? (
                          <div className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <>
                            <Shield className="w-4 h-4" />
                            <span>{isSetupState ? "Claim Master Account Slot" : "Proceed to Terminal"}</span>
                          </>
                        )}
                      </button>
                    </form>

                  </div>
                </div>
              ) : (
                // Conditional state B: Authenticated Admin Dashboard Panel
                <div className="p-6 space-y-6">
                  
                  {/* Dashboard Hero greeting item */}
                  <div className="bg-white border border-brand-border p-6 rounded-3xl shadow-sm md:flex justify-between items-center gap-6 text-left font-sans">
                    <div>
                      <h4 className="text-xl font-black text-brand-dark tracking-tight">Welcome back, {adminLoggedInUser}!</h4>
                      <p className="text-xs text-brand-muted mt-0.5 font-medium">Viewing real-time client registrations queried securely from Supabase live index values.</p>
                    </div>
                    <div className="mt-4 md:mt-0 flex flex-wrap gap-2 shrink-0">
                      <button 
                        onClick={() => fetchAppointments()}
                        disabled={appointmentsLoading}
                        className="bg-brand-bglight hover:bg-brand-border text-brand-primary font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer border border-brand-border/40"
                      >
                        {appointmentsLoading ? "Syncing..." : "Sync Database"}
                      </button>
                      <button 
                        onClick={handleAdminLogout}
                        className="bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer border border-red-100"
                        title="End admin session"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Logout
                      </button>
                    </div>
                  </div>

                  {/* Filter and overview metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-left font-sans">
                    
                    {/* Search query box */}
                    <div className="md:col-span-2 bg-white p-4 py-3 rounded-2xl border border-brand-border/85 shadow-sm flex items-center gap-3">
                      <Search className="w-4.5 h-4.5 text-brand-muted/70 shrink-0" />
                      <input 
                        type="text" 
                        value={adminSearchQuery}
                        onChange={(e) => setAdminSearchQuery(e.target.value)}
                        placeholder="Search bookings by client, email, or topic..."
                        className="w-full bg-transparent outline-none text-xs font-semibold text-brand-dark placeholder:text-brand-muted/50" 
                      />
                      {adminSearchQuery && (
                        <button onClick={() => setAdminSearchQuery('')} className="text-brand-muted hover:text-brand-dark text-xs font-bold leading-none p-1 bg-brand-bglight rounded-full">×</button>
                      )}
                    </div>

                    {/* Total metrics cards */}
                    <div className="bg-white p-4 py-3 rounded-2xl border border-brand-border/85 shadow-sm flex items-center justify-between">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-brand-muted">Active Bookings</div>
                        <div className="text-lg font-black text-brand-dark mt-0.5">{appointmentsList.length} total</div>
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center text-xs font-black">
                        #
                      </div>
                    </div>

                    <div className="bg-white p-4 py-3 rounded-2xl border border-brand-border/85 shadow-sm flex items-center justify-between">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-brand-muted">Sync Quality</div>
                        <div className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full mt-0.5 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Remote + Local
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center text-xs font-black">
                        OK
                      </div>
                    </div>

                  </div>

                  {/* Appointments detailed record-wise listings */}
                  <div className="space-y-3 font-sans">
                    <div className="text-left font-bold uppercase tracking-widest text-[10px] text-brand-muted">Registered Schedule Logs</div>

                    {appointmentsLoading && appointmentsList.length === 0 ? (
                      <div className="text-center py-20 bg-white border border-brand-border rounded-3xl space-y-3">
                        <div className="w-10 h-10 border-4 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin mx-auto" />
                        <p className="text-xs font-semibold text-brand-muted mx-auto">Syncing data from remote database indices...</p>
                      </div>
                    ) : appointmentsError && appointmentsList.length === 0 ? (
                      <div className="text-center py-16 bg-white border border-brand-border rounded-3xl p-6">
                        <p className="text-sm font-bold text-red-800 bg-red-100 rounded-xl p-3 inline-block">Failed to sync: {appointmentsError}</p>
                        <p className="text-xs text-brand-muted mt-2">Database state offline or appointments table is missing on target Supabase environment.</p>
                      </div>
                    ) : (
                      (() => {
                        const filtered = appointmentsList.filter(item => {
                          const query = adminSearchQuery.toLowerCase();
                          return (
                            (item.name || '').toLowerCase().includes(query) ||
                            (item.email || '').toLowerCase().includes(query) ||
                            (item.phone || '').toLowerCase().includes(query) ||
                            (item.consultation_type || '').toLowerCase().includes(query) ||
                            (item.notes || '').toLowerCase().includes(query)
                          );
                        });

                        if (filtered.length === 0) {
                          return (
                            <div className="text-center py-20 bg-white border border-brand-border rounded-3xl text-sm font-semibold text-brand-muted">
                              No scheduling entries found matching "{adminSearchQuery}".
                            </div>
                          );
                        }

                        return (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filtered.map((appt, idx) => {
                              const isResolving = resolvingId === appt.id || resolvingId === appt.email;
                              const isOfflineItem = String(appt.id || '').startsWith('offline_');
                              
                              return (
                                <div 
                                  key={appt.id || `appt-${idx}`} 
                                  className={`bg-white border rounded-2xl p-5 shadow-sm text-left relative flex flex-col justify-between hover:shadow transition-shadow group ${isOfflineItem ? 'border-amber-100 bg-slate-50/50' : 'border-brand-border'}`}
                                >
                                  {isOfflineItem && (
                                    <div className="absolute top-2 right-2 bg-amber-50 text-amber-800 border border-amber-200 text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                                      Local Sync Offline
                                    </div>
                                  )}
                                  
                                  <div className="space-y-3">
                                    <div className="flex justify-between items-start">
                                      <div>
                                        <span className="bg-brand-primary/10 text-brand-primary text-[10px] font-extrabold px-2 py-0.5 rounded uppercase">
                                          {appt.consultation_type || "Developer Consulting"}
                                        </span>
                                        <h5 className="font-extrabold text-base text-brand-dark mt-1">{appt.name}</h5>
                                      </div>
                                      
                                      <button 
                                        onClick={() => handleResolveAppointment(appt)}
                                        disabled={isResolving}
                                        className="text-brand-muted hover:text-red-600 p-2 bg-slate-100 hover:bg-red-50 rounded-xl transition-all cursor-pointer opacity-80 group-hover:opacity-100 outline-none border-none"
                                        title="Resolve and delete appointment"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 text-xs font-medium text-brand-muted">
                                      <div>
                                        <span className="text-[10px] text-brand-muted/70 block uppercase font-bold">Email Address</span>
                                        <a href={`mailto:${appt.email}`} className="text-brand-primary font-semibold hover:underline block truncate">
                                          {appt.email}
                                        </a>
                                      </div>
                                      <div>
                                        <span className="text-[10px] text-brand-muted/70 block uppercase font-bold">Phone Connection</span>
                                        <span className="text-brand-dark block truncate font-semibold">{appt.phone || "Not provided"}</span>
                                      </div>
                                    </div>

                                    {/* Appointment schedule timing */}
                                    <div className="bg-brand-bglight/55 border border-brand-border/75 p-3 rounded-xl flex justify-between items-center text-xs">
                                      <div>
                                        <span className="text-[9px] text-brand-muted block uppercase font-bold">Appointment date</span>
                                        <span className="text-brand-dark font-extrabold font-mono">
                                          {appt.appointment_date ? new Date(appt.appointment_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : 'Unknown'}
                                        </span>
                                      </div>
                                      <div className="text-right">
                                        <span className="text-[9px] text-brand-muted block uppercase font-bold">Target time</span>
                                        <span className="text-brand-dark font-extrabold font-mono font-sans">
                                          {appt.appointment_date ? new Date(appt.appointment_date).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : 'Unknown'}
                                        </span>
                                      </div>
                                    </div>

                                    {appt.notes && (
                                      <div className="bg-slate-50/70 border border-brand-border/50 p-3 rounded-xl">
                                        <span className="text-[9px] text-brand-muted block uppercase font-bold">Client Notes</span>
                                        <p className="text-xs text-brand-dark mt-0.5 leading-relaxed font-semibold italic">"{appt.notes}"</p>
                                      </div>
                                    )}
                                  </div>

                                  <div className="pt-3 mt-3 border-t border-brand-border/80 flex justify-between items-center text-[10px] text-brand-muted font-mono font-semibold">
                                    <span>Insertion ID: {String(appt.id || idx).substring(0, 10)}...</span>
                                    <span>Sync Status: Handled</span>
                                  </div>

                                </div>
                              );
                            })}
                          </div>
                        );
                      })()
                    )}
                  </div>

                </div>
              )}

            </div>

            {/* Footer branding of dialog container */}
            <div className="bg-white p-4 py-3 border-t border-brand-border shrink-0 text-center text-[10px] font-bold text-brand-muted tracking-wide flex justify-between items-center flex-col sm:flex-row gap-2 font-mono">
              <span>Security Terminal System v1.1.2 — Backend Synced</span>
              <span>Logged At: {new Date().toLocaleDateString()}</span>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
