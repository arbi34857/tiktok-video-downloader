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

  // States for CTA Banner Input Form
  const [ctaInput, setCtaInput] = useState('');
  const [ctaLoading, setCtaLoading] = useState(false);
  const [ctaError, setCtaError] = useState('');
  const [ctaResult, setCtaResult] = useState(false);
  const [ctaResultData, setCtaResultData] = useState<any>(null);

  // FAQ Accordion State (only one open at a time)
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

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

    </div>
  );
}
