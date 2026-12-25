import React from 'react';
import { BookOpen, Palette } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface NavbarProps {
  onOpenRules: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenRules }) => {
  const { theme, setIsThemeModalOpen } = useTheme();

  return (
    <header className="flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-2.5 sm:py-3 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 transition-colors">
      {/* Zone 1: Neon Caro Avatar Banner (Display Only - No Click Reset) */}
      <div className="flex items-center gap-3">
        <div className="flex items-center select-none">
          <img
            src="/caro-logo.png"
            alt="Avatar Trò Chơi Caro"
            className="h-10 sm:h-12 w-auto object-contain rounded-xl shadow-md pointer-events-none"
          />
        </div>
        <div className="hidden sm:block border-l border-slate-200 dark:border-slate-800 pl-3">
          <p className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
            Minimax AI
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Cắt tỉa Alpha-Beta
          </p>
        </div>
      </div>

      {/* Zone 2: Primary Action & Quick Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Theme Customizer Trigger Button */}
        <button
          onClick={() => setIsThemeModalOpen(true)}
          className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-all border border-slate-200 dark:border-slate-800 whitespace-nowrap shrink-0 group"
          title="Tùy chỉnh giao diện & đổi màu chủ đạo"
        >
          <div
            className="w-3.5 h-3.5 rounded-full shadow-xs shrink-0 group-hover:scale-110 transition-transform"
            style={{ backgroundColor: theme.primaryColor }}
          />
          <Palette className="w-3.5 h-3.5 hidden sm:inline" style={{ color: theme.primaryColor }} />
          <span className="font-semibold">{theme.name}</span>
        </button>

        {/* AI Guide Button */}
        <button
          onClick={onOpenRules}
          className="hidden sm:flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <BookOpen className="w-4 h-4" style={{ color: theme.primaryColor }} />
          <span>Hướng Dẫn AI</span>
        </button>
      </div>
    </header>
  );
};
