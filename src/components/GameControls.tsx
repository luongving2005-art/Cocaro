import React from 'react';
import { GameSettings, Difficulty } from '../types/game';
import { Undo2, Volume2, VolumeX, Award, Palette, ExternalLink, Timer, Lightbulb, Zap, Play, Square } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { THEMES, ThemeId } from '../types/theme';

interface GameControlsProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onUndo: () => void;
  canUndo: boolean;
  isAiThinking: boolean;
  isCvCrunning: boolean;
  onToggleCvC: () => void;
  onReset: (newSize?: number) => void;
  onGetHint?: () => void;
  onOpenBenchmark?: () => void;
  isHintDisabled?: boolean;
  isGameStarted: boolean;
  isGameOver?: boolean;
  onStartGame: () => void;
  onCancelGame: () => void;
}

const DIFFICULTY_ELO: Record<Difficulty, { label: string; elo: number; desc: string }> = {
  easy: { label: 'Dễ', elo: 900, desc: 'Độ sâu 1 · ~1.2s' },
  medium: { label: 'TB', elo: 1300, desc: 'Độ sâu 2 · ~2.2s' },
  hard: { label: 'Khó', elo: 1700, desc: 'Độ sâu 3 · ~3.8s' },
  expert: { label: 'Siêu', elo: 2100, desc: 'Độ sâu 3+ · ~5.5s' },
  master: { label: 'Thầy', elo: 2500, desc: 'Độ sâu 4 · ~7.0s' },
};

export const GameControls: React.FC<GameControlsProps> = ({
  settings,
  onUpdateSettings,
  onUndo,
  canUndo,
  isAiThinking,
  isCvCrunning,
  onToggleCvC,
  onReset,
  onGetHint,
  onOpenBenchmark,
  isHintDisabled,
  isGameStarted,
  isGameOver,
  onStartGame,
  onCancelGame,
}) => {
  const { theme, themeId, setTheme, setIsThemeModalOpen } = useTheme();

  return (
    <div className="flex flex-col gap-3.5 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/40 dark:shadow-none w-full">
      {/* Header with Title and Sound toggle */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
          <Award className="w-4 h-4" style={{ color: theme.primaryColor }} />
          <span>Cài Đặt Trận Đấu</span>
        </h3>
        <button
          onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
          className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={settings.soundEnabled ? 'Tắt Âm Thanh' : 'Bật Âm Thanh'}
        >
          {settings.soundEnabled ? (
            <Volume2 className="w-4 h-4" style={{ color: theme.primaryColor }} />
          ) : (
            <VolumeX className="w-4 h-4 text-slate-400" />
          )}
        </button>
      </div>

      {/* Theme Customizer Quick Switcher - Ultra-compact 1-line strip */}
      <div className="flex items-center justify-between px-3 py-2 bg-slate-50 dark:bg-slate-950/70 rounded-xl border border-slate-200/70 dark:border-slate-800/70">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
          <Palette className="w-3.5 h-3.5" style={{ color: theme.primaryColor }} />
          <span>Màu Giao Diện:</span>
        </div>
        <div className="flex items-center gap-2">
          {(Object.keys(THEMES) as ThemeId[]).map((id) => {
            const t = THEMES[id];
            const isSelected = themeId === id;
            return (
              <button
                key={id}
                onClick={() => setTheme(id)}
                title={`${t.name} - ${t.subtitle}`}
                className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                  isSelected ? 'ring-2 scale-110 shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: t.primaryColor,
                  outline: isSelected ? `2px solid ${t.primaryColor}` : undefined,
                }}
              >
                {isSelected && <span className="text-[9px] text-white font-bold leading-none">✓</span>}
              </button>
            );
          })}
          <button
            onClick={() => setIsThemeModalOpen(true)}
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
            title="Xem chi tiết các chủ đề"
          >
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Game Mode selector - 3 Compact Neon Art Cards */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
          Chế Độ Chơi
        </label>
        <div className="grid grid-cols-3 gap-2 items-stretch">
          <button
            onClick={() => {
              onUpdateSettings({ mode: 'PVC' });
              onReset();
            }}
            className={`relative aspect-[4/3] rounded-xl overflow-hidden border transition-all flex flex-col items-center justify-center p-0 group cursor-pointer ${
              settings.mode === 'PVC'
                ? 'ring-2 shadow-md scale-[1.02]'
                : 'border-slate-200 dark:border-slate-800 opacity-65 hover:opacity-100 hover:border-slate-400 dark:hover:border-slate-600'
            }`}
            style={{
              borderColor: settings.mode === 'PVC' ? theme.primaryColor : undefined,
              boxShadow: settings.mode === 'PVC' ? `0 0 14px ${theme.bgGlow}` : undefined,
              outline: settings.mode === 'PVC' ? `2px solid ${theme.primaryColor}` : undefined,
            }}
            title="Chế độ Người đấu máy"
          >
            <img
              src="/01_Nguoi_dau_may.png"
              alt="Người đấu máy"
              className="w-full h-full object-fill select-none pointer-events-none group-hover:scale-105 transition-transform duration-300"
            />
          </button>

          <button
            onClick={() => {
              onUpdateSettings({ mode: 'PVP' });
              onReset();
            }}
            className={`relative aspect-[4/3] rounded-xl overflow-hidden border transition-all flex flex-col items-center justify-center p-0 group cursor-pointer ${
              settings.mode === 'PVP'
                ? 'ring-2 shadow-md scale-[1.02]'
                : 'border-slate-200 dark:border-slate-800 opacity-65 hover:opacity-100 hover:border-slate-400 dark:hover:border-slate-600'
            }`}
            style={{
              borderColor: settings.mode === 'PVP' ? theme.primaryColor : undefined,
              boxShadow: settings.mode === 'PVP' ? `0 0 14px ${theme.bgGlow}` : undefined,
              outline: settings.mode === 'PVP' ? `2px solid ${theme.primaryColor}` : undefined,
            }}
            title="Chế độ 2 Người Chơi"
          >
            <img
              src="/Hai_nguoi_dau.png"
              alt="2 Người Chơi"
              className="w-full h-full object-cover select-none pointer-events-none group-hover:scale-105 transition-transform duration-300"
            />
          </button>

          <button
            onClick={() => {
              onUpdateSettings({ mode: 'CVC' });
              onReset();
            }}
            className={`relative aspect-[4/3] rounded-xl overflow-hidden border transition-all flex flex-col items-center justify-center p-0 group cursor-pointer ${
              settings.mode === 'CVC'
                ? 'ring-2 shadow-md scale-[1.02]'
                : 'border-slate-200 dark:border-slate-800 opacity-65 hover:opacity-100 hover:border-slate-400 dark:hover:border-slate-600'
            }`}
            style={{
              borderColor: settings.mode === 'CVC' ? theme.primaryColor : undefined,
              boxShadow: settings.mode === 'CVC' ? `0 0 14px ${theme.bgGlow}` : undefined,
              outline: settings.mode === 'CVC' ? `2px solid ${theme.primaryColor}` : undefined,
            }}
            title="Chế độ Máy đấu Máy"
          >
            <img
              src="/May_dau_may.png"
              alt="Máy đấu Máy"
              className="w-full h-full object-cover select-none pointer-events-none group-hover:scale-105 transition-transform duration-300"
            />
          </button>
        </div>
      </div>

      {/* Difficulty selector for PVC mode - Ultra-compact 5-segment chip row */}
      {settings.mode === 'PVC' && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-400">
            <span className="uppercase tracking-wide">Cấp Độ AI</span>
            <span className="font-mono text-xs font-bold" style={{ color: theme.primaryColor }}>
              {DIFFICULTY_ELO[settings.difficulty].label === 'Thầy' ? 'Bậc Thầy' : DIFFICULTY_ELO[settings.difficulty].label} ({DIFFICULTY_ELO[settings.difficulty].elo} Elo)
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            {(['easy', 'medium', 'hard', 'expert', 'master'] as Difficulty[]).map((diff) => {
              const info = DIFFICULTY_ELO[diff];
              const isSelected = settings.difficulty === diff;
              return (
                <button
                  key={diff}
                  onClick={() => onUpdateSettings({ difficulty: diff })}
                  className={`py-1.5 text-[11px] font-bold rounded-lg transition-all flex flex-col items-center justify-center ${
                    isSelected
                      ? 'text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  style={{
                    backgroundColor: isSelected ? theme.primaryColor : undefined,
                  }}
                  title={`${info.label} (${info.elo} Elo) - ${info.desc}`}
                >
                  <span>{info.label}</span>
                  <span className="text-[9px] font-mono opacity-80">{info.elo}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Difficulty selector for CVC mode (Separate for X and O) */}
      {settings.mode === 'CVC' && (
        <div className="space-y-2">
          {/* Máy X */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide" style={{ color: theme.xColor }}>
              <span>Máy X (Đi Trước)</span>
              <span className="font-mono">{DIFFICULTY_ELO[settings.cvcDifficultyX].elo} Elo</span>
            </div>
            <div className="grid grid-cols-5 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
              {(['easy', 'medium', 'hard', 'expert', 'master'] as Difficulty[]).map((diff) => (
                <button
                  key={diff}
                  onClick={() => onUpdateSettings({ cvcDifficultyX: diff })}
                  className={`py-1 text-[10px] font-bold rounded-lg capitalize transition-all ${
                    settings.cvcDifficultyX === diff
                      ? 'text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  style={{
                    backgroundColor: settings.cvcDifficultyX === diff ? theme.primaryColor : undefined,
                  }}
                >
                  {diff === 'easy' ? 'Dễ' : diff === 'medium' ? 'TB' : diff === 'hard' ? 'Khó' : diff === 'expert' ? 'Siêu' : 'Thầy'}
                </button>
              ))}
            </div>
          </div>

          {/* Máy O */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide" style={{ color: theme.oColor }}>
              <span>Máy O (Đi Sau)</span>
              <span className="font-mono">{DIFFICULTY_ELO[settings.cvcDifficultyO].elo} Elo</span>
            </div>
            <div className="grid grid-cols-5 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
              {(['easy', 'medium', 'hard', 'expert', 'master'] as Difficulty[]).map((diff) => (
                <button
                  key={diff}
                  onClick={() => onUpdateSettings({ cvcDifficultyO: diff })}
                  className={`py-1 text-[10px] font-bold rounded-lg capitalize transition-all ${
                    settings.cvcDifficultyO === diff
                      ? 'text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  style={{
                    backgroundColor: settings.cvcDifficultyO === diff ? theme.oColor : undefined,
                  }}
                >
                  {diff === 'easy' ? 'Dễ' : diff === 'medium' ? 'TB' : diff === 'hard' ? 'Khó' : diff === 'expert' ? 'Siêu' : 'Thầy'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Board Size & Player Symbol - Compact 2-column layout */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Board Size selector */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide flex items-center justify-between">
            <span>Bàn Cờ</span>
            <span className="font-mono font-bold" style={{ color: theme.primaryColor }}>
              {settings.boardSize}x{settings.boardSize}
            </span>
          </label>
          <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            {[10, 12, 15].map((size) => (
              <button
                key={size}
                onClick={() => {
                  onUpdateSettings({ boardSize: size, winCondition: 5 });
                  onReset(size);
                }}
                className={`py-1 text-[11px] font-bold rounded-lg transition-all ${
                  settings.boardSize === size
                    ? 'text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                style={{
                  backgroundColor: settings.boardSize === size ? theme.primaryColor : undefined,
                }}
              >
                {size}x{size}
              </button>
            ))}
          </div>
        </div>

        {/* Player symbol choice (in PVC mode) */}
        {settings.mode === 'PVC' ? (
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide flex items-center justify-between">
              <span>Quân Cờ</span>
              <span className="font-mono font-bold" style={{ color: settings.playerSymbol === 'X' ? theme.xColor : theme.oColor }}>
                {settings.playerSymbol} ({settings.playerSymbol === 'X' ? 'Đi trước' : 'Đi sau'})
              </span>
            </label>
            <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
              <button
                onClick={() => {
                  onUpdateSettings({ playerSymbol: 'X' });
                  onReset();
                }}
                className={`py-1 text-[11px] font-bold rounded-lg transition-all ${
                  settings.playerSymbol === 'X' ? 'text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
                style={{
                  backgroundColor: settings.playerSymbol === 'X' ? theme.xColor : undefined,
                }}
              >
                Chơi X
              </button>
              <button
                onClick={() => {
                  onUpdateSettings({ playerSymbol: 'O' });
                  onReset();
                }}
                className={`py-1 text-[11px] font-bold rounded-lg transition-all ${
                  settings.playerSymbol === 'O' ? 'text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
                style={{
                  backgroundColor: settings.playerSymbol === 'O' ? theme.oColor : undefined,
                }}
              >
                Chơi O
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-1 flex flex-col justify-end">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center py-1.5 px-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
              {settings.mode === 'PVP' ? '2 Người cùng máy' : 'Máy tự đấu với nhau'}
            </div>
          </div>
        )}
      </div>

      {/* Turn Timer Selector - Compact 3-option chip */}
      <div className="space-y-1">
        <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Timer className="w-3.5 h-3.5" style={{ color: theme.primaryColor }} />
            <span>Thời Gian Lượt Đi</span>
          </span>
          <span className="font-mono text-xs font-bold" style={{ color: theme.primaryColor }}>
            {settings.turnTimer === 0 ? 'Vô hạn' : `${settings.turnTimer}s / lượt`}
          </span>
        </label>
        <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          {[
            { val: 0, label: 'Vô Hạn' },
            { val: 30, label: '30s' },
            { val: 60, label: '60s' },
          ].map((item) => (
            <button
              key={item.val}
              onClick={() => onUpdateSettings({ turnTimer: item.val })}
              className={`py-1 text-[11px] font-bold rounded-lg transition-all ${
                settings.turnTimer === item.val
                  ? 'text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              style={{
                backgroundColor: settings.turnTimer === item.val ? theme.primaryColor : undefined,
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* AI Intelligence Actions: Hint & Benchmark */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onGetHint}
          disabled={isHintDisabled || isAiThinking}
          className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-bold text-amber-500 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/80 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-98"
          title="Nhờ AI gợi ý nước đi tối ưu kèm giải thích chiến thuật"
        >
          <Lightbulb className="w-3.5 h-3.5 fill-current" />
          <span>Gợi Ý (Hint)</span>
        </button>

        <button
          onClick={onOpenBenchmark}
          className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-bold text-cyan-600 dark:text-cyan-300 bg-cyan-50 dark:bg-cyan-950/40 hover:bg-cyan-100 dark:hover:bg-cyan-950/60 border border-cyan-200/80 dark:border-cyan-800/80 transition-all active:scale-98"
          title="Đo lường & so sánh tốc độ Minimax vs Alpha-Beta Pruning"
        >
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>Thử Nghiệm AI</span>
        </button>
      </div>

      {/* Match Play / Cancel Actions */}
      <div className="flex flex-col gap-2 pt-1">
        {!isGameStarted || isGameOver ? (
          <button
            onClick={onStartGame}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white shadow-lg transition-all active:scale-98 cursor-pointer"
            style={{
              backgroundColor: theme.primaryColor,
              boxShadow: `0 4px 14px ${theme.bgGlow}`,
            }}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isGameOver ? 'Chơi Ván Mới' : 'Bắt Đầu Chơi'}</span>
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={onCancelGame}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 border border-rose-200 dark:border-rose-900/60 shadow-xs transition-all active:scale-98 cursor-pointer"
              title="Hủy ván cờ hiện tại và quay về màn hình chuẩn bị"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Hủy Trận Đấu</span>
            </button>

            {settings.mode === 'CVC' ? (
              <button
                onClick={onToggleCvC}
                className={`flex-1 py-2 text-xs font-bold text-white rounded-xl shadow-md transition-all ${
                  isCvCrunning ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {isCvCrunning ? 'Tạm Dừng' : 'Tiếp Tục'}
              </button>
            ) : (
              <button
                onClick={onUndo}
                disabled={!canUndo || isAiThinking}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-all"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Đi Lại (Undo)</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
