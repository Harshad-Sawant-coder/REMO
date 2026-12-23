import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  LayoutTemplate,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
  BookOpen,
  Download,
  PenLine,
} from "lucide-react";

import { useState } from "react";
import "./LandingPage.css";

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

function LandingPage({ onNavigate }: LandingPageProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = (page: string) => {
    setMenuOpen(false);
    onNavigate(page);
  };

  const navbarLogoStyle: React.CSSProperties = {
    display: "block",
    height: "42px",
    width: "auto",
    maxWidth: "220px",
    objectFit: "contain",
    objectPosition: "left center",
    flexShrink: 0,
    opacity: 1,
    visibility: "visible",
  };

  const footerLogoStyle: React.CSSProperties = {
    display: "block",
    height: "36px",
    width: "auto",
    maxWidth: "200px",
    objectFit: "contain",
    objectPosition: "left center",
    flexShrink: 0,
    opacity: 1,
    visibility: "visible",
  };

  const features = [
    {
      icon: FileText,
      title: "Automatic Report Generation",
      description:
        "Turn your project information into a professionally structured academic report.",
      color: "blue",
    },
    {
      icon: LayoutTemplate,
      title: "Academic Templates",
      description:
        "Start with structured academic report formats designed for college projects.",
      color: "purple",
    },
    {
      icon: PenLine,
      title: "Easy Report Editing",
      description:
        "Edit your generated content and make every section your own.",
      color: "orange",
    },
    {
      icon: Download,
      title: "Professional PDF Export",
      description:
        "Export your completed academic report in a clean, print-ready format.",
      color: "green",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Enter Project Details",
      description:
        "Add your project title, college information and student details.",
      icon: BookOpen,
    },
    {
      number: "02",
      title: "Generate Your Report",
      description:
        "REMO organizes your information into a structured academic report.",
      icon: Sparkles,
    },
    {
      number: "03",
      title: "Edit Your Content",
      description: "Review the report and make changes wherever necessary.",
      icon: PenLine,
    },
    {
      number: "04",
      title: "Download Your PDF",
      description:
        "Export your final report, ready for printing and submission.",
      icon: Download,
    },
  ];

  return (
    <div className="remo-landing">
      {/* NAVBAR */}
      <header className="landing-navbar">
        <div className="landing-navbar-inner">
          <button
            className="landing-brand"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="REMO home"
          >
            <img
              src="/remo-logo.png"
              alt="REMO - Report Editor & Management Online"
              className="remo-brand-image"
              style={navbarLogoStyle}
              loading="eager"
              draggable={false}
            />
          </button>

          <nav className={`landing-nav-links ${menuOpen ? "open" : ""}`}>
            <a href="#home" onClick={() => setMenuOpen(false)}>
              Home
            </a>
            <a href="#features" onClick={() => setMenuOpen(false)}>
              Features
            </a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
              How It Works
            </a>
            <a href="#about" onClick={() => setMenuOpen(false)}>
              About
            </a>

            <div className="mobile-nav-actions">
              <button
                className="landing-login-button"
                onClick={() => navigate("Sign In")}
              >
                Sign In
              </button>

              <button
                className="landing-primary-button"
                onClick={() => navigate("Create Account")}
              >
                Create Account <ArrowRight size={16} />
              </button>
            </div>
          </nav>

          <div className="landing-nav-actions">
            <button
              className="landing-login-button"
              onClick={() => navigate("Sign In")}
            >
              Sign In
            </button>

            <button
              className="landing-primary-button"
              onClick={() => navigate("Create Account")}
            >
              Get Started <ArrowRight size={16} />
            </button>
          </div>

          <button
            className="landing-mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="landing-hero" id="home">
          <div className="landing-hero-background"></div>

          <div className="landing-container landing-hero-grid">
            <div className="landing-hero-content">
              <div className="landing-hero-label">
                <Sparkles size={15} /> A SMARTER WAY TO CREATE ACADEMIC REPORTS
              </div>

              <h1>
                Your Academic Reports.
                <span> Simplified.</span>
              </h1>

              <p className="landing-hero-description">
                Create structured, professional academic project reports without
                struggling with formatting. Focus on your project. Let REMO
                organize your report.
              </p>

              <div className="landing-hero-actions">
                <button
                  className="landing-primary-button hero-cta"
                  onClick={() => navigate("Create Account")}
                >
                  Get Started for Free
                  <ArrowRight size={18} />
                </button>

                <a className="landing-secondary-button" href="#how-it-works">
                  Explore How It Works
                  <ArrowUpRight size={17} />
                </a>
              </div>

              <div className="landing-trust-points">
                <span>
                  <CheckCircle2 size={16} /> Easy to use
                </span>
                <span>
                  <CheckCircle2 size={16} /> Academic templates
                </span>
                <span>
                  <CheckCircle2 size={16} /> Editable reports
                </span>
              </div>
            </div>

            {/* REPORT PREVIEW */}
            <div className="landing-hero-visual">
              <div className="landing-preview-glow"></div>

              <div className="landing-preview-window">
                <div className="preview-window-top">
                  <div className="preview-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>

                  <span>REMO Report Editor</span>

                  <div className="preview-window-status">
                    <span></span> Preview
                  </div>
                </div>

                <div className="preview-document-area">
                  <div className="preview-document">
                    <div className="preview-document-logo">
                      <FileText size={24} />
                    </div>

                    <div className="preview-college-name">
                      YOUR COLLEGE NAME
                    </div>

                    <div className="preview-document-line"></div>

                    <div className="preview-report-tag">PROJECT REPORT</div>

                    <h3>YOUR PROJECT TITLE</h3>

                    <p className="preview-document-subtitle">
                      Submitted in partial fulfillment of the academic
                      requirements
                    </p>

                    <div className="preview-submitted">
                      <span>SUBMITTED BY</span>
                      <div></div>
                      <div></div>
                    </div>

                    <div className="preview-document-footer">
                      ACADEMIC YEAR 2026–2027
                    </div>
                  </div>

                  <div className="preview-floating-card preview-card-top">
                    <span className="preview-floating-icon purple">
                      <Sparkles size={17} />
                    </span>

                    <div>
                      <strong>Structured Report</strong>
                      <small>Academic format</small>
                    </div>
                  </div>

                  <div className="preview-floating-card preview-card-bottom">
                    <span className="preview-floating-icon green">
                      <CheckCircle2 size={18} />
                    </span>

                    <div>
                      <strong>Ready to Edit</strong>
                      <small>Your content, your control</small>
                    </div>
                  </div>
                </div>
              </div>

              <div className="landing-visual-decoration decoration-one"></div>
              <div className="landing-visual-decoration decoration-two"></div>
            </div>
          </div>
        </section>

        {/* INTRO STRIP */}
        <section className="landing-intro-strip">
          <div className="landing-container landing-intro-inner">
            <div>
              <span className="intro-small-label">BUILT FOR STUDENTS</span>
              <h2>Less formatting. More focus on your project.</h2>
            </div>

            <div className="landing-intro-points">
              <span>
                <ShieldCheck size={18} /> Structured format
              </span>
              <span>
                <Zap size={18} /> Simple workflow
              </span>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="landing-section" id="features">
          <div className="landing-container">
            <div className="landing-section-heading">
              <span className="landing-section-label">WHAT REMO OFFERS</span>
              <h2>Everything you need to create your report.</h2>
              <p>
                A straightforward workspace for organizing, editing and
                exporting academic project reports.
              </p>
            </div>

            <div className="landing-features-grid">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <article className="landing-feature-card" key={feature.title}>
                    <div className={`landing-feature-icon ${feature.color}`}>
                      <Icon size={24} />
                    </div>

                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>

                    <span className="landing-feature-arrow">
                      <ArrowUpRight size={19} />
                    </span>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="landing-how-section" id="how-it-works">
          <div className="landing-container">
            <div className="landing-section-heading">
              <span className="landing-section-label">HOW IT WORKS</span>
              <h2>Four simple steps. One complete report.</h2>
              <p>
                From your project information to a professional academic report.
              </p>
            </div>

            <div className="landing-steps-grid">
              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <article className="landing-step-card" key={step.number}>
                    <div className="landing-step-top">
                      <span>{step.number}</span>
                      <Icon size={23} />
                    </div>

                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ABOUT / CTA */}
        <section className="landing-about-section" id="about">
          <div className="landing-container">
            <div className="landing-about-card">
              <div className="landing-about-content">
                <span className="landing-section-label">MEET REMO</span>

                <h2>
                  Your project deserves
                  <span> a better presentation.</span>
                </h2>

                <p>
                  REMO helps students transform their actual project information
                  into organized academic reports. You stay in control of your
                  content while REMO takes care of the structure and formatting.
                </p>

                <button
                  className="landing-primary-button"
                  onClick={() => navigate("Create Account")}
                >
                  Start Creating Reports
                  <ArrowRight size={17} />
                </button>
              </div>

              <div className="landing-about-decoration">
                <div className="about-decoration-circle circle-one"></div>
                <div className="about-decoration-circle circle-two"></div>

                <div className="about-decoration-icon">
                  <FileText size={64} />
                  <Sparkles size={25} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="landing-final-cta">
          <div className="landing-container">
            <span>READY TO GET STARTED?</span>
            <h2>Make your next project report simpler.</h2>
            <p>Start building your academic report with REMO.</p>

            <button
              className="landing-cta-white"
              onClick={() => navigate("Create Account")}
            >
              Create Your Account
              <ArrowRight size={18} />
            </button>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="landing-container">
          <div className="landing-footer-main">
            <div className="landing-footer-brand">
              <div className="landing-brand">
                <img
                  src="/remo-logo.png"
                  alt="REMO - Report Editor & Management Online"
                  className="remo-brand-image"
                  style={footerLogoStyle}
                  loading="eager"
                  draggable={false}
                />
              </div>

              <p>
                A simpler way to organize and create professional academic
                project reports.
              </p>
            </div>

            <div className="landing-footer-links">
              <div>
                <h4>Platform</h4>
                <a href="#features">Features</a>
                <a href="#how-it-works">How It Works</a>
                <a href="#about">About REMO</a>
              </div>

              <div>
                <h4>Account</h4>
                <button onClick={() => navigate("Sign In")}>Sign In</button>
                <button onClick={() => navigate("Create Account")}>
                  Create Account
                </button>
              </div>
            </div>
          </div>

          <div className="landing-footer-bottom">
            <span>© 2026 REMO. All rights reserved.</span>
            <span>Built to simplify academic reporting.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
