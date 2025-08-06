"use client";

import { useState } from "react";

// 3D Button Component
function Button({
  children,
  variant = "default",
  onClick,
  disabled,
  ...props
}) {
  const baseStyles = {
    position: "relative",
    border: "none",
    background: "transparent",
    padding: 0,
    cursor: disabled ? "not-allowed" : "pointer",
    outlineOffset: "4px",
    transition: "filter 250ms",
    userSelect: "none",
    touchAction: "manipulation",
    opacity: disabled ? 0.5 : 1,
  };

  const shadowStyles = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    borderRadius: "12px",
    background: "hsl(0deg 0% 0% / 0.4)",
    willChange: "transform",
    transform: "translateY(2px)",
    transition: "transform 600ms cubic-bezier(.3, .7, .4, 1)",
  };

  const edgeStyles = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    borderRadius: "12px",
    background:
      variant === "special"
        ? "linear-gradient(to left, hsl(220deg 100% 20%) 0%, hsl(220deg 100% 35%) 8%, hsl(220deg 100% 35%) 92%, hsl(220deg 100% 20%) 100%)"
        : "linear-gradient(to left, hsl(240deg 100% 16%) 0%, hsl(240deg 100% 32%) 8%, hsl(240deg 100% 32%) 92%, hsl(240deg 100% 16%) 100%)",
  };

  const frontStyles = {
    display: "block",
    position: "relative",
    padding: "14px 28px",
    borderRadius: "12px",
    fontSize: "1.1rem",
    fontWeight: "600",
    color: "white",
    background:
      variant === "special" ? "hsl(220deg 100% 50%)" : "hsl(240deg 100% 47%)",
    willChange: "transform",
    transform: "translateY(-4px)",
    transition: "transform 600ms cubic-bezier(.3, .7, .4, 1)",
  };

  const handleMouseEnter = (e) => {
    if (!disabled) {
      e.currentTarget.style.filter = "brightness(110%)";
      e.currentTarget.querySelector(".front").style.transform =
        "translateY(-6px)";
      e.currentTarget.querySelector(".front").style.transition =
        "transform 250ms cubic-bezier(.3, .7, .4, 1.5)";
      e.currentTarget.querySelector(".shadow").style.transform =
        "translateY(4px)";
      e.currentTarget.querySelector(".shadow").style.transition =
        "transform 250ms cubic-bezier(.3, .7, .4, 1.5)";
    }
  };

  const handleMouseLeave = (e) => {
    if (!disabled) {
      e.currentTarget.style.filter = "brightness(100%)";
      e.currentTarget.querySelector(".front").style.transform =
        "translateY(-4px)";
      e.currentTarget.querySelector(".front").style.transition =
        "transform 600ms cubic-bezier(.3, .7, .4, 1)";
      e.currentTarget.querySelector(".shadow").style.transform =
        "translateY(2px)";
      e.currentTarget.querySelector(".shadow").style.transition =
        "transform 600ms cubic-bezier(.3, .7, .4, 1)";
    }
  };

  const handleMouseDown = (e) => {
    if (!disabled) {
      e.currentTarget.querySelector(".front").style.transform =
        "translateY(-2px)";
      e.currentTarget.querySelector(".front").style.transition =
        "transform 34ms";
      e.currentTarget.querySelector(".shadow").style.transform =
        "translateY(1px)";
      e.currentTarget.querySelector(".shadow").style.transition =
        "transform 34ms";
    }
  };

  const handleMouseUp = (e) => {
    if (!disabled) {
      e.currentTarget.querySelector(".front").style.transform =
        "translateY(-6px)";
      e.currentTarget.querySelector(".front").style.transition =
        "transform 250ms cubic-bezier(.3, .7, .4, 1.5)";
      e.currentTarget.querySelector(".shadow").style.transform =
        "translateY(4px)";
      e.currentTarget.querySelector(".shadow").style.transition =
        "transform 250ms cubic-bezier(.3, .7, .4, 1.5)";
    }
  };

  return (
    <button
      style={baseStyles}
      onClick={disabled ? undefined : onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      disabled={disabled}
      {...props}
    >
      <span className="shadow" style={shadowStyles} />
      <span className="edge" style={edgeStyles} />
      <span className="front text" style={frontStyles}>
        {children}
      </span>
    </button>
  );
}

// Header Component
function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 bg-black/30 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <h1
              className="text-2xl font-bold text-white"
              style={{ fontFamily: "Inter, system-ui, sans-serif" }}
            >
              ProductLaunch
            </h1>
          </div>
          <nav className="hidden md:flex space-x-8">
            <a
              href="#"
              className="text-gray-300 hover:text-white transition-colors font-medium"
            >
              About
            </a>
            <a
              href="#"
              className="text-gray-300 hover:text-white transition-colors font-medium"
            >
              Features
            </a>
            <a
              href="#"
              className="text-gray-300 hover:text-white transition-colors font-medium"
            >
              Contact
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}

// Waitlist Form Component
function WaitlistForm({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email) return;
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const newCount = Math.floor(Math.random() * 1000) + 500;
    onSuccess(newCount);
    setEmail("");
    setIsSubmitting(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row gap-4">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Enter your email"
          className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent backdrop-blur-sm"
          style={{ fontFamily: "Inter, system-ui, sans-serif" }}
        />
        <Button
          variant="special"
          onClick={handleSubmit}
          disabled={isSubmitting || !email}
        >
          {isSubmitting ? "Joining..." : "Join Waitlist"}
        </Button>
      </div>
    </div>
  );
}

// Waitlist Signup Component
function WaitlistSignup() {
  const [waitlistCount, setWaitlistCount] = useState(0);

  const handleSuccess = (count) => {
    setWaitlistCount(count + 100);
  };

  return (
    <div className="w-full max-w-xl mx-auto p-8 flex flex-col justify-between min-h-screen">
      <div className="flex-1 flex flex-col justify-center items-center text-center">
        <div>
          <h2
            className="text-4xl sm:text-6xl font-black mb-6 bg-clip-text text-transparent bg-gradient-to-br from-white via-gray-100 to-gray-400"
            style={{
              fontFamily:
                "SF Pro Display, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
              lineHeight: "1.1",
              letterSpacing: "-0.02em",
            }}
          >
            Join Our Product Launch Waitlist
          </h2>
        </div>
        <div>
          {/* <p
            className="text-lg sm:text-xl mb-8 text-gray-300 max-w-lg"
            style={{ fontFamily: "Inter, system-ui, sans-serif" }}
          >
            Be part of something truly extraordinary. Join thousands of others
            already gaining early access to our revolutionary new product.
          </p> */}
        </div>
        <div className="w-full mb-6">
          <WaitlistForm onSuccess={handleSuccess} />
        </div>
        <div className="flex  sm:flex-row gap-4 items-center">
          <Button className="max-md:text-xs" variant="default">
            Become a Member
          </Button>
          <Button className="max-md:text-xs" variant="special">
            Make Donations
          </Button>
        </div>
        {/* <div className="flex flex-col sm:flex-row gap-4 items-center">
          <Button variant="default">Become a Member</Button>
          <Button variant="special">Make Donations</Button>
        </div> */}
        {waitlistCount > 0 && (
          <div className="mt-6 p-4 maxmd rounded-lg bg-green-500/20 border border-green-500/30 backdrop-blur-sm">
            <p
              className="text-green-300 font-semibold"
              style={{ fontFamily: "Inter, system-ui, sans-serif" }}
            >
              🎉 Success! You're #{waitlistCount} on the waitlist
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Main App Component
export default function App() {
  return (
    <main
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at center, #1E3A8A 0%, #0F172A 70%, #000000 100%)",
      }}
    >
      {/* Stronger vignette overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-10"
        style={{
          background:
            "radial-gradient(circle at center, transparent 0%, transparent 40%, rgba(0,0,0,0.3) 70%, rgba(0,0,0,0.8) 100%)",
        }}
      />

      <div className="">
        {/* Fixed Header */}
        <Header />

        {/* Background pattern */}
        <div
          className="fixed top-0 left-0 w-full h-full pointer-events-none z-10"
          style={{
            backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.008) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.008) 1px, transparent 1px)
          `,
            backgroundSize: "24px 24px",
            mask: "radial-gradient(ellipse at center, black 20%, transparent 70%)",
            WebkitMask:
              "radial-gradient(ellipse at center, black 20%, transparent 70%)",
          }}
        />

        {/* Content */}
        <div className="relative z-20 w-full">
          <WaitlistSignup />
        </div>
      </div>
    </main>
  );
}
