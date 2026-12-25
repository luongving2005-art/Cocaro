import React from 'react';
import { Player } from '../types/game';
import { Trophy, RotateCcw, Award, XCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface WinnerModalProps {
  winner: Player | 'DRAW' | null;
  onReset: () => void;
  onClose: () => void;
  totalMoves: number;
  winReason?: 'FIVE_IN_A_ROW' | 'TIMEOUT' | null;
}

export const WinnerModal: React.FC<WinnerModalProps> = ({ winner, onReset, onClose, totalMoves, winReason }) => {
  const { theme } = useTheme();

  if (winner === null) return null;

  const isDraw = winner === 'DRAW';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-8 text-center flex flex-col items-center animate-scale-in">
        {/* Caro Neon Banner (Original 1:1) */}
        <img
          src="/caro-logo.png"
          alt="Trò Chơi Caro"
          className="h-12 w-auto object-contain rounded-xl mb-4 select-none shadow-md"
        />

        {/* Trophy / Icon container */}
        <div
          className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-xl ${
            isDraw
              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 shadow-amber-500/20'
              : 'text-white'
          }`}
          style={{
            backgroundColor: !isDraw ? theme.primaryColor : undefined,
            boxShadow: !isDraw ? `0 10px 25px ${theme.bgGlow}` : undefined,
          }}
        >
          {isDraw ? <Award className="w-10 h-10" /> : <Trophy className="w-10 h-10 animate-bounce" />}
        </div>

        {/* Title */}
        <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight mb-2">
          {isDraw ? (
            'Trận Đấu Hòa!'
          ) : (
            <span>
              Người Chơi{' '}
              <span style={{ color: winner === 'X' ? theme.xColor : theme.oColor }}>
                {winner}
              </span>{' '}
              Chiến Thắng!
            </span>
          )}
        </h2>

        {/* Subtitle */}
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          {isDraw
            ? `Bàn cờ đã kín sau ${totalMoves} nước đi mà không phân định thắng thua.`
            : winReason === 'TIMEOUT'
              ? `Đối phương đã giành chiến thắng do bạn đã hết thời gian lượt đi (${totalMoves} nước đã đi).`
              : `Xuất sắc hoàn thành chuỗi 5 quân liên tiếp sau ${totalMoves} nước đi đấu trí căng thẳng.`}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <button
            onClick={onReset}
            className="flex-1 py-3 px-5 rounded-2xl text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all active:scale-98"
            style={{
              backgroundColor: theme.primaryColor,
              boxShadow: `0 8px 20px ${theme.bgGlow}`,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = theme.primaryHover;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = theme.primaryColor;
            }}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Đấu Lại</span>
          </button>

          <button
            onClick={onClose}
            className="flex-1 py-3 px-5 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-98 text-slate-700 dark:text-slate-200 font-bold text-sm flex items-center justify-center gap-2 transition-all"
          >
            <XCircle className="w-4 h-4" />
            <span>Thoát</span>
          </button>
        </div>
      </div>
    </div>
  );
};
