/**
 * Orbitsole Studio — Design Tokens
 * WCAG 2.1 AA compliant. Strict TypeScript.
 */

export const tokens = {
  // ─── Color ──────────────────────────────────────────────────────────────
  color: {
    // Editorial studio themes
    studio: {
      light: {
        // Backgrounds
        bg: {
          primary: '#FAFAFA',      // Page background
          secondary: '#F0F0F3',    // Panel/card background
          tertiary: '#E4E4E9',     // Subtle borders, dividers
          canvas: '#FFFFFF',       // 3D canvas wrapper
        },
        // Text
        text: {
          primary: '#0A0A0F',      // Headlines, high emphasis
          secondary: '#2D2D3A',    // Body copy
          tertiary: '#5A5A6E',     // Captions, meta
          inverse: '#FAFAFA',      // On dark surfaces
          link: '#0066CC',         // Interactive text
          linkHover: '#004499',
        },
        // Accent / Brand
        accent: {
          primary: '#0066CC',      // Primary CTAs, focus rings
          primaryHover: '#004499',
          secondary: '#FF6B1A',    // Solar Flare accent
          tertiary: '#4A90D9',     // Lunar Void accent
        },
        // Semantic
        semantic: {
          success: '#007A33',
          warning: '#CC6600',
          error: '#CC0033',
          focus: '#0066CC',
        },
        // Glassmorphic surfaces
        glass: {
          light: 'rgba(255, 255, 255, 0.72)',
          medium: 'rgba(255, 255, 255, 0.56)',
          heavy: 'rgba(255, 255, 255, 0.40)',
          border: 'rgba(10, 10, 15, 0.08)',
          shadow: 'rgba(10, 10, 15, 0.12)',
        },
      },
      dark: {
        bg: {
          primary: '#0A0A0F',
          secondary: '#14141C',
          tertiary: '#1E1E2A',
          canvas: '#0D0D14',
        },
        text: {
          primary: '#F0F0F5',
          secondary: '#C8C8D4',
          tertiary: '#8A8A9E',
          inverse: '#0A0A0F',
          link: '#66A3FF',
          linkHover: '#8CC0FF',
        },
        accent: {
          primary: '#66A3FF',
          primaryHover: '#8CC0FF',
          secondary: '#FF8C4A',
          tertiary: '#7AC3FF',
        },
        semantic: {
          success: '#33CC66',
          warning: '#FFB333',
          error: '#FF4D6A',
          focus: '#66A3FF',
        },
        glass: {
          light: 'rgba(20, 20, 28, 0.72)',
          medium: 'rgba(20, 20, 28, 0.56)',
          heavy: 'rgba(20, 20, 28, 0.40)',
          border: 'rgba(240, 240, 245, 0.10)',
          shadow: 'rgba(0, 0, 0, 0.40)',
        },
      },
    },

    // Signature colorways (from brief.md)
    colorway: {
      orbitalSilver: {
        upper: '#E8E8EC',
        midsole: '#1A1A2E',
        outsole: '#0D0D12',
        laces: '#E8E8EC',
        accent: '#B8C5D6',
      },
      solarFlare: {
        upper: '#FF6B1A',
        midsole: '#FFD700',
        outsole: '#1A1A1A',
        laces: '#FFD700',
        accent: '#FF6B1A',
      },
      lunarVoid: {
        upper: '#0A0A0F',
        midsole: '#FFFFFF',
        outsole: '#2D2D3A',
        laces: '#FFFFFF',
        accent: '#4A90D9',
      },
    },

    // PBR material presets
    material: {
      matte: { roughness: 0.9, metalness: 0.0, clearcoat: 0.0 },
      knit: { roughness: 0.85, metalness: 0.0, clearcoat: 0.0, sheen: 0.15, sheenRoughness: 0.6 },
      glossy: { roughness: 0.15, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.05 },
      translucent: { roughness: 0.25, metalness: 0.0, clearcoat: 0.8, transmission: 0.6, thickness: 1.2, ior: 1.33 },
      metallic: { roughness: 0.35, metalness: 0.9, clearcoat: 0.2 },
      rubber: { roughness: 0.7, metalness: 0.0, clearcoat: 0.0 },
    },
  },

  // ─── Typography ─────────────────────────────────────────────────────────
  typography: {
    fontFamily: {
      display: 'var(--font-display)',   // Editorial headlines — loaded via next/font
      body: 'var(--font-body)',         // UI, body copy
      mono: 'var(--font-mono)',         // Code, specs, technical labels
    },
    fontSize: {
      // Fluid scale (clamp) — mobile → desktop
      xs: 'clamp(0.75rem, 0.7rem + 0.25vw, 0.875rem)',      // 12→14px
      sm: 'clamp(0.875rem, 0.825rem + 0.25vw, 1rem)',       // 14→16px
      base: 'clamp(1rem, 0.95rem + 0.25vw, 1.125rem)',      // 16→18px
      lg: 'clamp(1.125rem, 1.05rem + 0.375vw, 1.375rem)',   // 18→22px
      xl: 'clamp(1.375rem, 1.25rem + 0.625vw, 1.875rem)',   // 22→30px
      '2xl': 'clamp(1.875rem, 1.625rem + 1.25vw, 2.875rem)', // 30→46px
      '3xl': 'clamp(2.5rem, 2rem + 2.5vw, 4.5rem)',         // 40→72px
      '4xl': 'clamp(3.5rem, 2.5rem + 5vw, 7rem)',           // 56→112px
    },
    fontWeight: {
      light: 300,
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
    lineHeight: {
      tight: 1.1,
      snug: 1.25,
      normal: 1.5,
      relaxed: 1.625,
      loose: 1.875,
    },
    letterSpacing: {
      tight: '-0.02em',
      normal: '0',
      wide: '0.02em',
      wider: '0.04em',
      mono: '0.03em',
    },
  },

  // ─── Spacing ────────────────────────────────────────────────────────────
  spacing: {
    0: '0',
    1: '0.25rem',   // 4px
    2: '0.5rem',    // 8px
    3: '0.75rem',   // 12px
    4: '1rem',      // 16px
    5: '1.25rem',   // 20px
    6: '1.5rem',    // 24px
    8: '2rem',      // 32px
    10: '2.5rem',   // 40px
    12: '3rem',     // 48px
    16: '4rem',     // 64px
    20: '5rem',     // 80px
    24: '6rem',     // 96px
    32: '8rem',     // 128px
  },

  // ─── Border Radius ──────────────────────────────────────────────────────
  borderRadius: {
    none: '0',
    sm: '0.375rem',   // 6px
    md: '0.5rem',     // 8px
    lg: '0.75rem',    // 12px
    xl: '1rem',       // 16px
    '2xl': '1.5rem',  // 24px
    full: '9999px',
  },

  // ─── Shadows / Elevation ────────────────────────────────────────────────
  shadow: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
    // Glassmorphic
    glass: '0 8px 32px 0 rgb(0 0 0 / 0.12)',
    glassHeavy: '0 16px 48px 0 rgb(0 0 0 / 0.20)',
  },

  // ─── Transitions ────────────────────────────────────────────────────────
  transition: {
    fast: '120ms cubic-bezier(0.4, 0, 0.2, 1)',
    normal: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
    spring: '400ms cubic-bezier(0.34, 1.56, 0.64, 1)',
  },

  // ─── Z-Index ────────────────────────────────────────────────────────────
  zIndex: {
    base: 0,
    dropdown: 100,
    sticky: 200,
    modal: 400,
    popover: 500,
    tooltip: 600,
    toast: 700,
    cursor: 800,
  },

  // ─── Breakpoints ────────────────────────────────────────────────────────
  breakpoint: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  // ─── Canvas / 3D ────────────────────────────────────────────────────────
  canvas: {
    dpr: [1, 2] as const,
    maxWidth: 1920,
    maxHeight: 1080,
    fov: 50,
    near: 0.1,
    far: 100,
  },
} as const;

// Type helpers
export type Tokens = typeof tokens;
export type ColorwayKey = keyof typeof tokens.color.colorway;
export type MaterialPresetKey = keyof typeof tokens.color.material;
export type StudioTheme = 'light' | 'dark';