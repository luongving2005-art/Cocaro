import React from 'react';
import { X, Trophy, Award, Trash2, Play } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Move } from '../types/game';

export interface MatchRecord {
  id: string;
  date: string;
  mode: string;
  difficulty: string;
  boardSize: number;
  winner: 'X' | 'O' | 'DRAW';
  totalMoves: number;
  moves?: Move[];
}

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: MatchRecord[];
  onClearHistory: () => void;
  onSelectReplay?: (match: MatchRecord) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  history,
  onClearHistory,
  onSelectReplay,
}) => {
  const { theme } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <img
              src="/caro-logo.png"
              alt="Trò Chơi Caro"
              className="h-7 w-auto object-contain rounded-md select-none shadow-sm"
            />
            <h2 className="text-base font-bold text-slate-100">
              Lịch Sử Chi Tiết Ván Đấu ({history.length})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="p-6 space-y-3 overflow-y-auto flex-1">
          {history.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              Chưa có lịch sử ván đấu nào được lưu lại. Hãy bắt đầu chơi ngay!
            </div>
          ) : (
            history.map((match, idx) => {
              const isDraw = match.winner === 'DRAW';
              const winnerColor = match.winner === 'X' ? theme.xColor : theme.oColor;
              return (
                <div
                  key={match.id || idx}
                  className="flex items-center justify-between p-4 bg-slate-950 rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: isDraw ? 'rgba(234, 179, 8, 0.15)' : `${winnerColor}20`,
                        color: isDraw ? '#eab308' : winnerColor,
                      }}
                    >
                      {isDraw ? <Award className="w-5 h-5" /> : <Trophy className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-200">
                        {isDraw ? (
                          'Trận đấu hòa'
                        ) : (
                          <span>
                            Người chơi{' '}
                            <span style={{ color: winnerColor }}>{match.winner}</span>{' '}
                            thắng
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5 font-mono">
                        <span>{match.difficulty.toUpperCase()}</span>
                        <span>·</span>
                        <span>{match.boardSize}x{match.boardSize}</span>
                        <span>·</span>
                        <span>{match.totalMoves} nước</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-[11px] font-mono text-slate-500 text-right">
                      {match.date}
                    </div>
                    {onSelectReplay && match.moves && match.moves.length > 0 && (
                      <button
                        onClick={() => onSelectReplay(match)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-white transition-all shadow-xs active:scale-95"
                        style={{ backgroundColor: theme.primaryColor }}
                        title="Xem lại từng nước đi của ván cờ"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Xem lại</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-950/60">
          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-xl transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa lịch sử</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="ml-auto px-5 py-2 text-xs font-semibold text-white rounded-xl transition-colors"
            style={{ backgroundColor: theme.primaryColor }}
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
