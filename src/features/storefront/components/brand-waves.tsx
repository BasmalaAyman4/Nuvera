export function BrandTopWave() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 64"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 -top-px block h-7 w-full sm:h-9 md:h-11 lg:h-12"
    >
      {/* 1. Page cream background cutout across the top */}
      <path
        d="M 0 0 L 1440 0 L 1440 10 C 1400 7, 1350 5, 1300 6 C 1150 8, 1000 36, 860 42 C 760 44, 580 44, 400 12 C 375 12, 355 14, 340 16 C 310 12, 280 9, 240 8 C 160 6, 80 8, 0 14 Z"
        fill="currentColor"
        className="text-background"
      />

      {/* 2. Top-right outer translucent wave layer (lightest muted sage) */}
      <path
        d="M 860 42 C 1000 36, 1150 8, 1300 6 C 1350 5, 1400 7, 1440 10 L 1440 22 C 1390 20, 1330 16, 1260 16 C 1100 16, 960 38, 860 42 Z"
        fill="#c8c2ad"
        fillOpacity="0.65"
      />

      {/* 3. Top-right inner translucent wave layer (medium sage) */}
      <path
        d="M 960 36 C 1070 26, 1180 11, 1310 11 C 1360 11, 1405 13, 1440 15 L 1440 22 C 1390 20, 1330 16, 1260 16 C 1120 16, 1040 28, 960 36 Z"
        fill="#95987c"
        fillOpacity="0.7"
      />

      {/* 4. Top-left translucent wave layer */}
      <path
        d="M 0 14 C 80 8, 160 6, 240 8 C 280 9, 310 12, 340 16 C 300 13, 260 12, 220 12 C 140 12, 70 18, 0 24 Z"
        fill="#a09f85"
        fillOpacity="0.55"
      />
    </svg>
  );
}

export function BrandBottomWave() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 70"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 -bottom-px block h-8 w-full sm:h-11 md:h-13 lg:h-15"
    >
      {/* 1. Page cream background cutout across the bottom */}
      <path
        d="M 0 32 C 110 38, 230 62, 350 62 C 420 62, 480 52, 520 42 C 640 26, 800 26, 900 32 C 940 34, 980 40, 1020 48 C 1100 62, 1200 66, 1300 66 C 1360 66, 1405 58, 1440 48 L 1440 70 L 0 70 Z"
        fill="currentColor"
        className="text-background"
      />

      {/* 2. Bottom-left translucent wave ribbon */}
      <path
        d="M 0 32 C 110 38, 230 62, 350 62 C 420 62, 480 52, 520 42 C 460 46, 400 50, 340 50 C 220 50, 100 24, 0 20 Z"
        fill="#c8c2ad"
        fillOpacity="0.65"
      />

      {/* 3. Bottom-right inner translucent wave ribbon */}
      <path
        d="M 900 32 C 980 44, 1080 58, 1180 58 C 1280 58, 1370 42, 1440 32 L 1440 22 C 1360 26, 1260 46, 1160 46 C 1060 46, 960 36, 900 32 Z"
        fill="#95987c"
        fillOpacity="0.7"
      />

      {/* 4. Bottom-right outer translucent wave ribbon */}
      <path
        d="M 1020 48 C 1100 62, 1200 66, 1300 66 C 1360 66, 1405 58, 1440 48 L 1440 32 C 1370 42, 1280 58, 1180 58 C 1110 58, 1060 52, 1020 48 Z"
        fill="#c8c2ad"
        fillOpacity="0.55"
      />
    </svg>
  );
}

export function BrandSilkOverlay() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 440 280"
      fill="none"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-y-0 left-0 h-full w-[340px] max-w-full opacity-50 rtl:right-0 rtl:left-auto rtl:scale-x-[-1]"
    >
      <defs>
        <linearGradient id="silk-ribbon-1" x1="0%" y1="0%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="silk-ribbon-2" x1="0%" y1="20%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="60%" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="silk-fill-grad" x1="0%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="60%" stopColor="#ffffff" stopOpacity="0.01" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path
        d="M -30 15 C 60 45, 120 100, 95 170 C 80 220, 140 250, 240 280 L 200 280 C 110 250, 50 220, 70 170 C 85 110, 35 55, -30 30 Z"
        fill="url(#silk-fill-grad)"
      />
      <path
        d="M -30 15 C 60 45, 120 100, 95 170 C 80 220, 140 250, 240 280"
        stroke="url(#silk-ribbon-1)"
        strokeWidth="1.2"
      />
      <path
        d="M -20 50 C 70 80, 135 140, 120 200 C 110 245, 160 275, 270 290"
        stroke="url(#silk-ribbon-2)"
        strokeWidth="1"
      />
    </svg>
  );
}
