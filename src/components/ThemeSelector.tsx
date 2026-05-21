import React from "react";
import { ColorTheme, LayoutType } from "../types";
import { Palette, Layers, Sparkles } from "lucide-react";

interface ThemeSelectorProps {
  theme: ColorTheme;
  setTheme: (t: ColorTheme) => void;
  layout: LayoutType;
  setLayout: (l: LayoutType) => void;
}

export const themeStyles: Record<ColorTheme, {
  bg: string;
  card: string;
  text: string;
  textSecondary: string;
  primary: string;
  accent: string;
  border: string;
  ring: string;
  fontsSerif: string;
}> = {
  vintage: {
    bg: "bg-[#0A1612] text-[#F4EFE6]",
    card: "bg-[#11241E] border-[#C5A880]/30",
    text: "text-[#EFECE1]",
    textSecondary: "text-[#B9C6B1]",
    primary: "from-[#C5A880] to-[#E5C290]",
    accent: "text-[#D4AF37] border-[#D4AF37]/40 hover:bg-[#D4AF37]/10",
    border: "border-[#C5A880]/20",
    ring: "focus:ring-[#D4AF37]",
    fontsSerif: "font-serif tracking-tight font-semibold"
  },
  amber: {
    bg: "bg-[#1A120B] text-[#F3EFE0]",
    card: "bg-[#271F17] border-[#9A7B56]/30",
    text: "text-[#FAF6F0]",
    textSecondary: "text-[#CBB59F]",
    primary: "from-[#9A7B56] to-[#D5B895]",
    accent: "text-[#E6C594] border-[#E6C594]/30 hover:bg-[#E6C594]/10",
    border: "border-[#9A7B56]/20",
    ring: "focus:ring-[#E6C594]",
    fontsSerif: "font-serif tracking-wide font-normal"
  },
  scholar: {
    bg: "bg-[#0D111E] text-[#EBEFF5]",
    card: "bg-[#161B33] border-[#7084B8]/30",
    text: "text-[#F1F5F9]",
    textSecondary: "text-[#94A5CC]",
    primary: "from-[#8FA4D6] to-[#B8C8F0]",
    accent: "text-[#C084FC] border-[#C084FC]/30 hover:bg-[#C084FC]/10",
    border: "border-[#7084B8]/20",
    ring: "focus:ring-[#C084FC]",
    fontsSerif: "font-serif tracking-normal font-semibold"
  },
  light: {
    bg: "bg-[#FAF8F5] text-[#2C3333]",
    card: "bg-white border-[#D6C7B2]/40 shadow-sm",
    text: "text-[#2A3131]",
    textSecondary: "text-[#6B7280]",
    primary: "from-[#8C6239] to-[#BF9B63]",
    accent: "text-[#8C6239] border-[#8C6239]/40 hover:bg-[#8C6239]/5",
    border: "border-[#E5DCD0]",
    ring: "focus:ring-[#8C6239]",
    fontsSerif: "font-serif tracking-tight font-semibold"
  }
};

export default function ThemeSelector({ theme, setTheme, layout, setLayout }: ThemeSelectorProps) {
  const activeStyle = themeStyles[theme];

  return (
    <div className={`p-5 rounded-xl border ${activeStyle.card} transition-all duration-300`}>
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-amber-500 animate-spin-slow" />
        <h3 className={`text-base uppercase tracking-wider ${activeStyle.fontsSerif} ${activeStyle.text}`}>
          Customizer Panel
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Colors selector */}
        <div>
          <label className="text-xs uppercase tracking-wider text-amber-500 font-mono mb-2 block">
            Imperial Paint
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              id="set-theme-vintage"
              onClick={() => setTheme("vintage")}
              className={`px-3 py-1.5 rounded-lg text-xs font-serif border flex items-center gap-1.5 transition-all
                ${theme === "vintage" 
                  ? "bg-[#C5A880] text-[#0A1612] border-[#C5A880]" 
                  : "bg-transparent text-emerald-400 border-emerald-900/40 hover:bg-[#11241E]"}`}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-800 border border-[#C5A880]"></div>
              Imperial Green
            </button>
            <button
              id="set-theme-amber"
              onClick={() => setTheme("amber")}
              className={`px-3 py-1.5 rounded-lg text-xs font-serif border flex items-center gap-1.5 transition-all
                ${theme === "amber" 
                  ? "bg-[#E6C594] text-[#1A120B] border-[#E6C594]" 
                  : "bg-transparent text-amber-300 border-amber-950/40 hover:bg-amber-950/20"}`}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-amber-900 border border-amber-500"></div>
              Royal Amber
            </button>
            <button
              id="set-theme-scholar"
              onClick={() => setTheme("scholar")}
              className={`px-3 py-1.5 rounded-lg text-xs font-serif border flex items-center gap-1.5 transition-all
                ${theme === "scholar" 
                  ? "bg-[#8FA4D6] text-[#04060C] border-[#8FA4D6]" 
                  : "bg-transparent text-blue-400 border-blue-900/40 hover:bg-slate-900"}`}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-900 border border-indigo-400"></div>
              Royal Scholar
            </button>
            <button
              id="set-theme-light"
              onClick={() => setTheme("light")}
              className={`px-3 py-1.5 rounded-lg text-xs font-serif border flex items-center gap-1.5 transition-all
                ${theme === "light" 
                  ? "bg-[#8C6239] text-[#FAF8F5] border-[#8C6239]" 
                  : "bg-transparent text-stone-600 border-stone-300 hover:bg-stone-100"}`}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-[#FAF8F5] border border-stone-600"></div>
              Parchment
            </button>
          </div>
        </div>

        {/* Layout selector */}
        <div>
          <label className="text-xs uppercase tracking-wider text-amber-500 font-mono mb-2 block">
            Chamber Architecture
          </label>
          <div className="flex gap-2">
            <button
              id="layout-sidebar"
              onClick={() => setLayout("sidebar")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-all w-full justify-center
                ${layout === "sidebar" 
                  ? "bg-amber-500/20 text-yellow-300 border-amber-500" 
                  : "bg-transparent text-[#B9C6B1] border-stone-700/40 hover:bg-stone-500/10"}`}
            >
              <Layers className="w-3.5 h-3.5" />
              Imperial Sidebar
            </button>
            <button
              id="layout-classic"
              onClick={() => setLayout("classic")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-all w-full justify-center
                ${layout === "classic" 
                  ? "bg-amber-500/20 text-yellow-300 border-amber-500" 
                  : "bg-transparent text-[#B9C6B1] border-stone-700/40 hover:bg-stone-500/10"}`}
            >
              <Palette className="w-3.5 h-3.5" />
              Classic Top Grid
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
