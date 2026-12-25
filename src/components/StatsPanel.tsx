import React from 'react';
import { AIStats, Move } from '../types/game';
import { Cpu, Activity, Clock, Layers, History, Trophy, RotateCcw, FileText } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface MatchStats {
  wins: number;
  losses: number;
  draws: number;
}

interface StatsPanelProps {
  stats: AIStats | null;
  moves: Move[];
  matchStats: MatchStats;
  onResetStats: () => void;
  onOpenHistory: () => void;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({
  stats,
  moves,
  matchStats,
  onResetStats,
  onOpenHistory,
}) => {
  const { theme } = useTheme();
  const totalMatches = matchStats.wins + matchStats.losses + matchStats.draws;
  const winRate = totalMatches > 0 ? Math.round((matchStats.wins / totalMatches) * 100) : 0;

  return (
    <div className="flex flex-col gap-3.5 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/40 dark:shadow-none w-full">
      {/* Header with Title and Reset button */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>Thống Kê Ván Đấu</span>
        </h3>
        <button
          onClick={onResetStats}
          className="text-[10px] text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 transition-colors"
          title="Đặt lại thống kê thắng/thua"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Đặt lại</span>
        </button>
      </div>

      {/* Match Win/Loss/Draw Scoreboard - Compact 3-box strip */}
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-900/60">
            <div className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">Thắng</div>
            <div className="text-base font-bold font-mono text-emerald-700 dark:text-emerald-300 tabular-nums">{matchStats.wins}</div>
          </div>
          <div className="p-1.5 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-900/60">
            <div className="text-[10px] uppercase font-bold text-rose-600 dark:text-rose-400">Thua</div>
            <div className="text-base font-bold font-mono text-rose-700 dark:text-rose-300 tabular-nums">{matchStats.losses}</div>
          </div>
          <div className="p-1.5 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-900/60">
            <div className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400">Hòa</div>
            <div className="text-base font-bold font-mono text-amber-700 dark:text-amber-300 tabular-nums">{matchStats.draws}</div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1">
          <span>Tổng số trận: <strong className="text-slate-900 dark:text-slate-100">{totalMatches}</strong></span>
          <span>
            Tỷ lệ thắng:{' '}
            <strong className="font-bold" style={{ color: theme.primaryColor }}>
              {winRate}%
            </strong>
          </span>
        </div>

        {/* View History Button */}
        <button
          onClick={onOpenHistory}
          className="w-full py-1.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 font-semibold text-xs flex items-center justify-center gap-1.5 border border-slate-200 dark:border-slate-800 transition-all"
          style={{
            borderColor: theme.borderGlow,
            color: theme.primaryColor,
          }}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Xem Lịch Sử Chi Tiết Ván Đấu</span>
        </button>
      </div>

      {/* Minimax Algorithm Metrics - Compact 2x2 grid */}
      <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
          <Cpu className="w-3.5 h-3.5" style={{ color: theme.primaryColor }} />
          <span>Thông Số Thuật Toán Minimax</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
              <Layers className="w-3 h-3" style={{ color: theme.primaryColor }} />
              <span>Độ sâu:</span>
            </div>
            <span className="font-bold font-mono text-xs text-slate-900 dark:text-slate-100">
              {stats ? `${stats.searchDepth} lớp` : '—'}
            </span>
          </div>

          <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
              <Activity className="w-3 h-3" style={{ color: theme.primaryColor }} />
              <span>Số nút:</span>
            </div>
            <span className="font-bold font-mono text-xs text-slate-900 dark:text-slate-100">
              {stats ? stats.nodesEvaluated.toLocaleString() : '0'}
            </span>
          </div>

          <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
              <Clock className="w-3 h-3" style={{ color: theme.primaryColor }} />
              <span>Thời gian:</span>
            </div>
            <span className="font-bold font-mono text-xs text-slate-900 dark:text-slate-100">
              {stats ? `${stats.timeMs} ms` : '—'}
            </span>
          </div>

          <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
              <Cpu className="w-3 h-3" style={{ color: theme.primaryColor }} />
              <span>Đánh giá:</span>
            </div>
            <span className="font-bold font-mono text-xs text-slate-900 dark:text-slate-100">
              {stats ? stats.evaluationScore.toLocaleString() : '0'}
            </span>
          </div>
        </div>
      </div>

      {/* Move History log - Compact scrollable list */}
      <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
          <div className="flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" style={{ color: theme.primaryColor }} />
            <span>Nước Đi Đã Đánh</span>
          </div>
          <span className="font-mono text-xs font-bold" style={{ color: theme.primaryColor }}>
            {moves.length}
          </span>
        </div>
        <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
          {moves.length === 0 ? (
            <p className="text-[11px] text-slate-400 italic py-1.5 text-center">Chưa có nước đi nào.</p>
          ) : (
            moves.map((m, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between px-2.5 py-1 text-[11px] bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-100 dark:border-slate-800/80 font-mono"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">#{idx + 1}</span>
                  <span
                    className="font-bold px-1.5 py-0.2 rounded border text-[10px]"
                    style={{
                      borderColor: m.player === 'X' ? `${theme.xColor}50` : `${theme.oColor}50`,
                      backgroundColor: m.player === 'X' ? `${theme.xColor}15` : `${theme.oColor}15`,
                      color: m.player === 'X' ? theme.xColor : theme.oColor,
                    }}
                  >
                    {m.player}
                  </span>
                </div>
                <span className="text-slate-600 dark:text-slate-300">
                  [{m.row}, {m.col}]
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
