/** Decorative brand motif behind the page title. It is not live data. */
export const HeroBackdrop = () => (
  <svg
    className="hero-backdrop"
    viewBox="0 0 1200 220"
    preserveAspectRatio="xMaxYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient
        id="hero-ribbon"
        x1="0"
        y1="0"
        x2="1200"
        y2="0"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="var(--brand-cyan)" stopOpacity="0" />
        <stop offset="35%" stopColor="var(--brand-cyan)" stopOpacity="0.7" />
        <stop offset="75%" stopColor="var(--brand-violet)" stopOpacity="0.8" />
        <stop offset="100%" stopColor="var(--brand-violet)" stopOpacity="0.1" />
      </linearGradient>
      <linearGradient
        id="hero-ecg"
        x1="620"
        y1="0"
        x2="1120"
        y2="0"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="var(--brand-violet)" stopOpacity="0" />
        <stop offset="60%" stopColor="var(--brand-violet)" />
        <stop offset="100%" stopColor="var(--brand-cyan)" />
      </linearGradient>
      <filter id="hero-glow" x="-20%" y="-50%" width="140%" height="200%">
        <feGaussianBlur stdDeviation="10" />
      </filter>
      <filter id="hero-soft" x="-20%" y="-50%" width="140%" height="200%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
    </defs>
    <g className="hero-ribbon">
      <path
        d="M-40 170 C 180 30, 400 20, 600 110 S 960 190, 1240 40"
        stroke="url(#hero-ribbon)"
        strokeWidth="26"
        opacity="0.35"
        filter="url(#hero-glow)"
      />
      <path
        d="M-40 170 C 180 30, 400 20, 600 110 S 960 190, 1240 40"
        stroke="url(#hero-ribbon)"
        strokeWidth="1.5"
      />
      <path
        d="M-40 196 C 220 70, 420 60, 640 140 S 980 200, 1240 90"
        stroke="url(#hero-ribbon)"
        strokeWidth="1"
        opacity="0.45"
      />
    </g>
    <g className="hero-ecg">
      <path
        d="M620 120 H900 L914 120 L928 66 L944 168 L960 92 L972 120 H1110"
        stroke="url(#hero-ecg)"
        strokeWidth="6"
        opacity="0.5"
        filter="url(#hero-soft)"
        pathLength={1}
      />
      <path
        d="M620 120 H900 L914 120 L928 66 L944 168 L960 92 L972 120 H1110"
        stroke="url(#hero-ecg)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
      />
      <circle
        className="hero-dot-glow"
        cx="1110"
        cy="120"
        r="12"
        fill="var(--brand-cyan)"
        filter="url(#hero-soft)"
      />
      <circle cx="1110" cy="120" r="4.5" fill="var(--brand-cyan)" />
    </g>
  </svg>
);
