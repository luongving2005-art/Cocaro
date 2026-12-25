import React from 'react';
import { Player } from '../types/game';
import { useTheme } from '../context/ThemeContext';
import { TrendingUp } from 'lucide-react';

interface EvaluationBarProps {
  percentX: number;
  percentO: number;
  scoreX: number;
  leadPlayer: Player | 'DRAW';
}

export const EvaluationBar: React.FC<EvaluationBarProps> = ({
  percentX,
  percentO,
  leadPlayer,
}) => {
  const { theme } = useTheme();

  return (
    <div className="w-full max-w-2xl flex flex-col gap-1.5 mb-3 px-3 py-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
      {/* Top labels */}
      <div className="flex items-center justify-between text-xs font-bold">
        <div className="flex items-center gap-1.5" style={{ color: theme.xColor }}>
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.xColor }} />
          <span>Người chơi X</span>
          <span className="font-mono text-xs px-1.5 py-0.2 rounded-md bg-slate-100 dark:bg-slate-800">
            {percentX}%
          </span>
        </div>

        <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <TrendingUp className="w-3.5 h-3.5" style={{ color: theme.primaryColor }} />
          <span>
            {leadPlayer === 'DRAW'
              ? 'Thế cờ cân bằng'
              : `Bên ${leadPlayer} chiếm ưu thế`}
          </span>
        </div>

        <div className="flex items-center gap-1.5" style={{ color: theme.oColor }}>
          <span className="font-mono text-xs px-1.5 py-0.2 rounded-md bg-slate-100 dark:bg-slate-800">
            {percentO}%
          </span>
          <span>Người chơi O</span>
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.oColor }} />
        </div>
      </div>

      {/* Progress Bar Strip */}
      <div className="relative h-2.5 w-full bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden flex border border-slate-200/80 dark:border-slate-800">
        {/* X share */}
        <div
          className="h-full transition-all duration-500 ease-out flex items-center justify-end"
          style={{
            width: `${percentX}%`,
            backgroundColor: theme.xColor,
            boxShadow: `0 0 10px ${theme.xGlowColor}`,
          }}
        />

        {/* Center Divider Mark */}
        <div className="absolute top-0 bottom-0 left-1/2 -ml-px w-0.5 bg-white/70 dark:bg-slate-700/80 z-10" />

        {/* O share */}
        <div
          className="h-full transition-all duration-500 ease-out"
          style={{
            width: `${percentO}%`,
            backgroundColor: theme.oColor,
            boxShadow: `0 0 10px ${theme.oGlowColor}`,
          }}
        />
      </div>
    </div>
  );
};

