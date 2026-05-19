// ── EduTrack Theme System ──────────────────────────────────
// Supports Dark (night) and Light (day) themes

export const DARK = {
  bg:        "#0b1120",
  surface:   "#131A2D",
  surface2:  "#1c2438",
  surface3:  "#273045",
  border:    "rgba(255,255,255,0.06)",
  gold:      "#e8b96a",
  goldDim:   "rgba(232,185,106,0.12)",
  goldMid:   "rgba(232,185,106,0.3)",
  teal:      "#10b981",
  tealDim:   "rgba(16,185,129,0.12)",
  rose:      "#ef4444",
  roseDim:   "rgba(239,68,68,0.12)",
  purple:    "#a78bfa",
  purpleDim: "rgba(167,139,250,0.12)",
  blue:      "#3b82f6",
  blueDim:   "rgba(59,130,246,0.12)",
  green:     "#10b981",
  greenDim:  "rgba(16,185,129,0.12)",
  text:      "#ffffff",
  textMuted: "#94a3b8",
  textDim:   "#64748b",
  
  // Custom theme gradients
  btnPrimary: "linear-gradient(to right, #8a2be2, #00d2ff)",
  btnText:    "#ffffff",
  boxShadow:  "0 8px 32px rgba(138, 43, 226, 0.4)",
  glassBg:    "rgba(15, 23, 42, 0.65)",
  glassBorder:"rgba(255, 255, 255, 0.15)"
};

export const LIGHT = {
  bg:        "#f5f3ef",
  surface:   "#ffffff",
  surface2:  "#f0ede8",
  surface3:  "#e8e4de",
  border:    "rgba(0,0,0,0.08)",
  gold:      "#b8860b",
  goldDim:   "rgba(184,134,11,0.1)",
  goldMid:   "rgba(184,134,11,0.3)",
  teal:      "#0d9488",
  tealDim:   "rgba(13,148,136,0.1)",
  rose:      "#dc2626",
  roseDim:   "rgba(220,38,38,0.08)",
  purple:    "#7c3aed",
  purpleDim: "rgba(124,58,237,0.08)",
  blue:      "#2563eb",
  blueDim:   "rgba(37,99,235,0.08)",
  green:     "#059669",
  greenDim:  "rgba(5,150,105,0.08)",
  text:      "#1a1a2e",
  textMuted: "#4a5568",
  textDim:   "#9aa0ab",
  
  // Custom theme gradients
  btnPrimary: "linear-gradient(to right, #8a2be2, #00d2ff)",
  btnText:    "#ffffff",
  boxShadow:  "0 8px 32px rgba(138, 43, 226, 0.3)",
  glassBg:    "rgba(255, 255, 255, 0.65)",
  glassBorder:"rgba(0, 0, 0, 0.1)"
};

export const font = "'Playfair Display', serif";
export const body = "'DM Sans', sans-serif";
export const mono = "'DM Mono', monospace";

export const FONTS_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');`;

// Default — dark theme
export const C = DARK;