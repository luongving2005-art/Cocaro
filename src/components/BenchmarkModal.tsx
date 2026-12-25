import React, { useState } from 'react';
import { X, Play, Zap, Layers, Activity, Clock, CheckCircle2, Copy, Check } from 'lucide-react';
import { BoardState, BenchmarkResult } from '../types/game';
import { benchmarkAlgorithms } from '../utils/ai';
import { useTheme } from '../context/ThemeContext';

interface BenchmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  board: BoardState;
  winCondition: number;
}

export const BenchmarkModal: React.FC<BenchmarkModalProps> = ({
  isOpen,
  onClose,
  board,
  winCondition,
}) => {
  const { theme } = useTheme();
  const [depth, setDepth] = useState<number>(2);
  const [result, setResult] = useState<BenchmarkResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  if (!isOpen) return null;

  const handleRunBenchmark = () => {
    setIsRunning(true);
    setResult(null);

    // Give UI a tick to render loading spinner
    setTimeout(() => {
      try {
        const res = benchmarkAlgorithms(board, depth, winCondition);
        setResult(res);
      } finally {
        setIsRunning(false);
      }
    }, 50);
  };

  const handleCopyReport = () => {
    if (!result) return;
    const text = `--- KẾT QUẢ THỬ NGHIỆM ĐỒ ÁN AI: MINIMAX VS ALPHA-BETA PRUNING ---
- Độ sâu tìm kiếm (Depth): ${depth} lớp
- Số nút duyệt Minimax thuần: ${result.minimaxNodes.toLocaleString()} nút (${result.minimaxTimeMs} ms)
- Số nút duyệt Alpha-Beta Pruning: ${result.alphaBetaNodes.toLocaleString()} nút (${result.alphaBetaTimeMs} ms)
- Số nút cắt tỉa thành công: ${result.prunedNodes.toLocaleString()} nút (${result.prunedPercent}%)
- Tốc độ tăng tốc (Speedup): ${result.speedup}x lần`;
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Thử Nghiệm & Đo Lường Thuật Toán AI
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                So sánh định lượng: Minimax thuần vs Alpha-Beta Pruning
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Controls */}
          <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" style={{ color: theme.primaryColor }} />
                <span>Độ sâu tìm kiếm (Depth)</span>
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDepth(d)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      depth === d
                        ? 'text-white shadow-xs'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                    }`}
                    style={{
                      backgroundColor: depth === d ? theme.primaryColor : undefined,
                    }}
                  >
                    Độ sâu {d}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleRunBenchmark}
              disabled={isRunning}
              className="w-full py-2.5 px-4 text-xs font-bold text-white rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
              style={{
                backgroundColor: theme.primaryColor,
                boxShadow: `0 4px 14px ${theme.bgGlow}`,
              }}
            >
              {isRunning ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Đang tính toán ma trận quyết định...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Bắt Đầu Đo Hiệu Năng Trên Thế Cờ Hiện Tại</span>
                </>
              )}
            </button>
          </div>

          {/* Results Display */}
          {result && (
            <div className="space-y-4 animate-scale-in">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Kết Quả Đo Lường Thực Nghiệm</span>
                </h3>
                <button
                  onClick={handleCopyReport}
                  className="text-xs font-semibold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                  title="Sao chép kết quả để dán vào báo cáo đồ án"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Đã chép!' : 'Chép vào Báo cáo'}</span>
                </button>
              </div>

              {/* Highlight summary card */}
              <div className="p-4 bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-indigo-500/10 rounded-2xl border border-emerald-500/30 flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Tỉ Lệ Nút Cắt Tỉa Thành Công</div>
                  <div className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {result.prunedPercent}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Tốc Độ Tăng Tốc</div>
                  <div className="text-2xl font-black font-mono text-cyan-600 dark:text-cyan-400 mt-0.5">
                    {result.speedup}x
                  </div>
                </div>
              </div>

              {/* Comparison Grid */}
              <div className="grid grid-cols-2 gap-3">
                {/* Minimax Pure */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center justify-between">
                    <span>Minimax Thuần</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 font-mono">Không cắt</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 mb-0.5">
                      <Activity className="w-3 h-3 text-rose-500" />
                      <span>Số nút đã duyệt:</span>
                    </div>
                    <div className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100">
                      {result.minimaxNodes.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 mb-0.5">
                      <Clock className="w-3 h-3 text-rose-500" />
                      <span>Thời gian:</span>
                    </div>
                    <div className="text-sm font-bold font-mono text-slate-700 dark:text-slate-300">
                      {result.minimaxTimeMs} ms
                    </div>
                  </div>
                </div>

                {/* Alpha-Beta Pruned */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2" style={{ borderColor: theme.borderGlow }}>
                  <div className="text-xs font-bold flex items-center justify-between" style={{ color: theme.primaryColor }}>
                    <span>Alpha-Beta Pruning</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded text-white font-mono" style={{ backgroundColor: theme.primaryColor }}>Tối ưu</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 mb-0.5">
                      <Activity className="w-3 h-3 text-emerald-500" />
                      <span>Số nút đã duyệt:</span>
                    </div>
                    <div className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400">
                      {result.alphaBetaNodes.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 mb-0.5">
                      <Clock className="w-3 h-3 text-emerald-500" />
                      <span>Thời gian:</span>
                    </div>
                    <div className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
                      {result.alphaBetaTimeMs} ms
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!result && !isRunning && (
            <div className="text-center py-6 text-xs text-slate-400">
              Nhấn nút <strong>Bắt Đầu Đo</strong> ở trên để chạy thử nghiệm và so sánh số lượng node cây tìm kiếm giữa hai thuật toán.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors border border-slate-700"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

