import React from 'react';
import { BoardState, WinningLine } from '../types/game';
import { useTheme } from '../context/ThemeContext';
import { Lightbulb } from 'lucide-react';

interface GameBoardProps {
  board: BoardState;
  onCellClick: (row: number, col: number) => void;
  winningLine: WinningLine | null;
  lastMove: { row: number; col: number } | null;
  hintCell?: { row: number; col: number } | null;
  disabled: boolean;
}

// Player X SVG Neon Icon (Customized by Theme)
const NeonX: React.FC<{ color: string; glow: string }> = ({ color, glow }) => (
  <svg
    className="w-6 h-6 sm:w-8 sm:h-8 animate-scale-in select-none"
    viewBox="0 0 24 24"
    fill="none"
    style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
  >
    <path
      d="M6 6L18 18M18 6L6 18"
      stroke={color}
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Player O SVG Neon Icon (Customized by Theme)
const NeonO: React.FC<{ color: string; glow: string }> = ({ color, glow }) => (
  <svg
    className="w-6 h-6 sm:w-8 sm:h-8 animate-scale-in select-none"
    viewBox="0 0 24 24"
    fill="none"
    style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
  >
    <circle
      cx="12"
      cy="12"
      r="7.5"
      stroke={color}
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  </svg>
);

export const GameBoard: React.FC<GameBoardProps> = ({
  board,
  onCellClick,
  winningLine,
  lastMove,
  hintCell,
  disabled,
}) => {
  const { theme } = useTheme();
  const size = board.length;

  // Check if cell is part of winning line
  const isWinningCell = (r: number, c: number) => {
    if (!winningLine) return false;
    return winningLine.cells.some(([wr, wc]) => wr === r && wc === c);
  };

  const isLastMove = (r: number, c: number) => {
    return lastMove?.row === r && lastMove?.col === c;
  };

  const isHintCell = (r: number, c: number) => {
    return hintCell?.row === r && hintCell?.col === c;
  };

  // Determine grid template columns based on size
  const getGridStyle = () => {
    return {
      gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
    };
  };

  return (
    <div
      className="flex flex-col items-center justify-center p-3.5 sm:p-5 bg-slate-900/90 dark:bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl max-w-full overflow-x-auto transition-all duration-300"
      style={{
        boxShadow: `0 20px 45px -10px ${theme.bgGlow}`,
      }}
    >
      {/* Board coordinate headers (columns) */}
      <div className="flex mb-1" style={getGridStyle()}>
        <div className="w-6 h-6" /> {/* Corner offset */}
        {Array.from({ length: size }).map((_, c) => (
          <div
            key={c}
            className="w-8 h-6 sm:w-10 sm:h-6 flex items-center justify-center text-[10px] font-mono text-slate-500"
          >
            {c}
          </div>
        ))}
      </div>

      <div className="flex">
        {/* Row coordinates */}
        <div className="flex flex-col mr-1" style={{ gap: '0px' }}>
          {Array.from({ length: size }).map((_, r) => (
            <div
              key={r}
              className="w-6 h-8 sm:w-6 sm:h-10 flex items-center justify-center text-[10px] font-mono text-slate-500"
            >
              {r}
            </div>
          ))}
        </div>

        {/* The actual grid container with glowing neon aesthetic according to active theme */}
        <div
          className="grid gap-1.5 bg-slate-950 p-3 rounded-2xl border-2 shadow-2xl transition-all duration-300"
          style={{
            ...getGridStyle(),
            borderColor: theme.borderGlow,
            boxShadow: `0 0 30px -5px ${theme.bgGlow}`,
          }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              const winning = isWinningCell(r, c);
              const last = isLastMove(r, c);
              const isHint = isHintCell(r, c);

              return (
                <button
                  key={`${r}-${c}`}
                  disabled={disabled || cell !== null}
                  onClick={() => onCellClick(r, c)}
                  className={`relative w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-all duration-200 group ${
                    cell === null && !disabled
                      ? 'bg-slate-900/80 hover:bg-slate-800 border border-slate-800 cursor-pointer shadow-xs'
                      : 'bg-slate-900/90 border border-slate-800'
                  } ${winning ? 'ring-4 ring-amber-400 animate-pulse z-10 bg-amber-950/60' : ''} ${
                    isHint ? 'ring-2 ring-amber-400 animate-bounce z-10 bg-amber-500/20 shadow-lg' : ''
                  }`}
                  style={{
                    boxShadow: isHint
                      ? '0 0 16px rgba(251, 191, 36, 0.8)'
                      : last
                        ? `0 0 12px ${theme.primaryColor}`
                        : undefined,
                    outline: isHint
                      ? '2px solid #f59e0b'
                      : last
                        ? `2px solid ${theme.primaryColor}`
                        : undefined,
                  }}
                  aria-label={`Cell row ${r}, col ${c}, value ${cell || 'empty'}`}
                >
                  {/* Hint Icon badge if empty */}
                  {isHint && cell === null && (
                    <Lightbulb className="w-4 h-4 text-amber-300 animate-pulse" />
                  )}

                  {/* Subtle grid intersection dot if empty and not hint */}
                  {cell === null && !isHint && (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-700/80 group-hover:scale-125 transition-transform" />
                  )}

                  {/* Player X stone */}
                  {cell === 'X' && (
                    <NeonX color={theme.xColor} glow={theme.xGlowColor} />
                  )}

                  {/* Player O stone */}
                  {cell === 'O' && (
                    <NeonO color={theme.oColor} glow={theme.oGlowColor} />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
