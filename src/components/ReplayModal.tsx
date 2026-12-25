import React, { useState, useEffect, useMemo } from 'react';
import { X, Play, Pause, SkipBack, SkipForward, ChevronLeft, ChevronRight, Camera, RotateCcw } from 'lucide-react';
import { Move, Player } from '../types/game';
import { MatchRecord } from './HistoryModal';
import { useTheme } from '../context/ThemeContext';

interface ReplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  match: MatchRecord | null;
}

export const ReplayModal: React.FC<ReplayModalProps> = ({
  isOpen,
  onClose,
  match,
}) => {
  const { theme } = useTheme();
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const moves: Move[] = useMemo(() => match?.moves || [], [match]);
  const boardSize = match?.boardSize || 10;

  // Reset to final state when opening a new match
  useEffect(() => {
    if (isOpen && match) {
      setCurrentStep(moves.length);
      setIsPlaying(false);
    }
  }, [isOpen, match, moves.length]);

  // Auto-play interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= moves.length) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 700);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, moves.length]);

  // Reconstruct board at current step
  const replayBoard = useMemo(() => {
    const b: (Player | null)[][] = Array.from({ length: boardSize }, () =>
      Array(boardSize).fill(null)
    );
    for (let i = 0; i < currentStep && i < moves.length; i++) {
      const m = moves[i];
      if (m && m.row < boardSize && m.col < boardSize) {
        b[m.row][m.col] = m.player;
      }
    }
    return b;
  }, [boardSize, currentStep, moves]);

  const lastMove = currentStep > 0 && currentStep <= moves.length ? moves[currentStep - 1] : null;

  // Screenshot export using HTML5 canvas
  const handleExportPNG = () => {
    const cellSize = 42;
    const padding = 40;
    const totalDim = padding * 2 + boardSize * cellSize;

    const canvas = document.createElement('canvas');
    canvas.width = totalDim;
    canvas.height = totalDim + 60; // Extra room for watermark/header
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Title / Header
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Cờ Caro - Ván Đấu Replay (Nước ${currentStep}/${moves.length})`, padding, 28);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${match?.mode || 'Caro'} · Kích thước: ${boardSize}x${boardSize} · ${match?.date || ''}`, padding, 48);

    // Grid background
    const gridTop = padding + 25;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(padding, gridTop, boardSize * cellSize, boardSize * cellSize);

    // Grid Lines
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;

    for (let i = 0; i <= boardSize; i++) {
      // Horizontal
      ctx.beginPath();
      ctx.moveTo(padding, gridTop + i * cellSize);
      ctx.lineTo(padding + boardSize * cellSize, gridTop + i * cellSize);
      ctx.stroke();

      // Vertical
      ctx.beginPath();
      ctx.moveTo(padding + i * cellSize, gridTop);
      ctx.lineTo(padding + i * cellSize, gridTop + boardSize * cellSize);
      ctx.stroke();
    }

    // Coordinates
    ctx.fillStyle = '#64748b';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < boardSize; i++) {
      // Top col
      ctx.fillText(`${i}`, padding + i * cellSize + cellSize / 2, gridTop - 6);
      // Left row
      ctx.fillText(`${i}`, padding - 12, gridTop + i * cellSize + cellSize / 2 + 3);
    }

    // Draw Stones
    for (let r = 0; r < boardSize; r++) {
      for (let c = 0; c < boardSize; c++) {
        const val = replayBoard[r][c];
        if (!val) continue;

        const cx = padding + c * cellSize + cellSize / 2;
        const cy = gridTop + r * cellSize + cellSize / 2;
        const radius = cellSize * 0.35;

        // Is last move ring
        if (lastMove && lastMove.row === r && lastMove.col === c) {
          ctx.strokeStyle = theme.primaryColor;
          ctx.lineWidth = 2.5;
          ctx.strokeRect(padding + c * cellSize + 2, gridTop + r * cellSize + 2, cellSize - 4, cellSize - 4);
        }

        if (val === 'X') {
          ctx.strokeStyle = theme.xColor;
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx - radius, cy - radius);
          ctx.lineTo(cx + radius, cy + radius);
          ctx.moveTo(cx + radius, cy - radius);
          ctx.lineTo(cx - radius, cy + radius);
          ctx.stroke();
        } else {
          ctx.strokeStyle = theme.oColor;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // Download file
    const link = document.createElement('a');
    link.download = `caro_replay_nuoc_${currentStep}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (!isOpen || !match) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-sm"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>Xem Lại Ván Đấu (Replay)</span>
                <span className="text-xs px-2 py-0.5 rounded-md font-mono bg-slate-100 dark:bg-slate-800 text-slate-500">
                  {match.mode}
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                {match.date} · {boardSize}x{boardSize} · Thắng: {match.winner}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportPNG}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
              title="Chụp & Tải ảnh bàn cờ PNG"
            >
              <Camera className="w-3.5 h-3.5" style={{ color: theme.primaryColor }} />
              <span className="hidden sm:inline">Chụp Ảnh PNG</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Board View */}
        <div className="p-4 flex flex-col items-center justify-center overflow-y-auto flex-1 bg-slate-100/50 dark:bg-slate-950/40">
          {moves.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              Ván đấu này không có dữ liệu các nước đi chi tiết.
            </div>
          ) : (
            <div className="flex flex-col items-center">
              {/* Board */}
              <div
                className="grid gap-1 bg-slate-950 p-2.5 rounded-2xl border-2 shadow-xl"
                style={{
                  gridTemplateColumns: `repeat(${boardSize}, minmax(0, 1fr))`,
                  borderColor: theme.borderGlow,
                }}
              >
                {replayBoard.map((row, r) =>
                  row.map((cell, c) => {
                    const isLast = lastMove?.row === r && lastMove?.col === c;
                    return (
                      <div
                        key={`${r}-${c}`}
                        className={`w-6 h-6 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center border transition-all ${
                          cell === null
                            ? 'bg-slate-900/60 border-slate-800/80'
                            : 'bg-slate-900 border-slate-700'
                        }`}
                        style={{
                          outline: isLast ? `2px solid ${theme.primaryColor}` : undefined,
                          boxShadow: isLast ? `0 0 10px ${theme.primaryColor}` : undefined,
                        }}
                      >
                        {cell === 'X' && (
                          <span
                            className="font-bold text-xs sm:text-base font-mono"
                            style={{ color: theme.xColor }}
                          >
                            X
                          </span>
                        )}
                        {cell === 'O' && (
                          <span
                            className="font-bold text-xs sm:text-base font-mono"
                            style={{ color: theme.oColor }}
                          >
                            O
                          </span>
                        )}
                        {cell === null && (
                          <span className="w-1 h-1 rounded-full bg-slate-800" />
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Step info banner */}
              <div className="mt-3 text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
                <span>Nước đi:</span>
                <span className="font-mono font-bold text-sm" style={{ color: theme.primaryColor }}>
                  {currentStep} / {moves.length}
                </span>
                {lastMove && (
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    Người chơi <strong style={{ color: lastMove.player === 'X' ? theme.xColor : theme.oColor }}>{lastMove.player}</strong> đặt tại ({lastMove.row}, {lastMove.col})
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Replay Controls & Timeline */}
        {moves.length > 0 && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            {/* Timeline Slider */}
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono text-slate-400">0</span>
              <input
                type="range"
                min="0"
                max={moves.length}
                value={currentStep}
                onChange={(e) => {
                  setCurrentStep(Number(e.target.value));
                  setIsPlaying(false);
                }}
                className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                style={{ accentColor: theme.primaryColor }}
              />
              <span className="text-[11px] font-mono text-slate-400">{moves.length}</span>
            </div>

            {/* Playback Buttons */}
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => {
                  setCurrentStep(0);
                  setIsPlaying(false);
                }}
                disabled={currentStep === 0}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                title="Về nước đầu tiên"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setCurrentStep((p) => Math.max(0, p - 1));
                  setIsPlaying(false);
                }}
                disabled={currentStep === 0}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                title="Lùi 1 nước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  if (currentStep >= moves.length) {
                    setCurrentStep(0);
                  }
                  setIsPlaying(!isPlaying);
                }}
                className="px-4 py-2 rounded-xl text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95"
                style={{ backgroundColor: theme.primaryColor }}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isPlaying ? 'Tạm Dừng' : currentStep >= moves.length ? 'Phát Lại' : 'Phát Tự Động'}</span>
              </button>

              <button
                onClick={() => {
                  setCurrentStep((p) => Math.min(moves.length, p + 1));
                  setIsPlaying(false);
                }}
                disabled={currentStep >= moves.length}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                title="Tiến 1 nước"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setCurrentStep(moves.length);
                  setIsPlaying(false);
                }}
                disabled={currentStep >= moves.length}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                title="Đến nước cuối cùng"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

