import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { BoardState, GameSettings, Move, WinningLine, AIStats, Player, HintResult } from './types/game';
import { checkWin, isBoardFull, findBestMove, getHintMove, getEvaluationProbability } from './utils/ai';
import { soundFx } from './utils/audio';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { GameBoard } from './components/GameBoard';
import { GameControls } from './components/GameControls';
import { StatsPanel } from './components/StatsPanel';
import { RulesModal } from './components/RulesModal';
import { WinnerModal } from './components/WinnerModal';
import { HistoryModal, MatchRecord } from './components/HistoryModal';
import { ThemeModal } from './components/ThemeModal';
import { EvaluationBar } from './components/EvaluationBar';
import { BenchmarkModal } from './components/BenchmarkModal';
import { ReplayModal } from './components/ReplayModal';
import { Trophy, Sliders, BarChart3, Timer, Lightbulb } from 'lucide-react';

function GameApp() {
  const { theme } = useTheme();

  const [settings, setSettings] = useState<GameSettings>({
    boardSize: 10,
    winCondition: 5,
    mode: 'PVC',
    difficulty: 'expert',
    cvcDifficultyX: 'hard',
    cvcDifficultyO: 'master',
    playerSymbol: 'X',
    allowUndo: true,
    soundEnabled: true,
    turnTimer: 0, // Default 0 (unlimited), user can opt into 30s or 60s
  });

  const [board, setBoard] = useState<BoardState>(() =>
    Array.from({ length: 10 }, () => Array(10).fill(null))
  );

  const [currentTurn, setCurrentTurn] = useState<Player>('X');
  const [winner, setWinner] = useState<Player | 'DRAW' | null>(null);
  const [winReason, setWinReason] = useState<'FIVE_IN_A_ROW' | 'TIMEOUT' | null>(null);
  const [winningLine, setWinningLine] = useState<WinningLine | null>(null);
  const [moves, setMoves] = useState<Move[]>([]);
  const [lastMove, setLastMove] = useState<{ row: number; col: number } | null>(null);
  const [aiStats, setAiStats] = useState<AIStats | null>(null);

  // Match stats stored in localStorage with session reset on first launch, but retained on reload
  const [matchStats, setMatchStats] = useState<{ wins: number; losses: number; draws: number }>(() => {
    try {
      const isNewSession = !sessionStorage.getItem('caro_session_active');
      if (isNewSession) {
        sessionStorage.setItem('caro_session_active', 'true');
        localStorage.removeItem('caro_match_stats');
        localStorage.removeItem('caro_match_history');
        return { wins: 0, losses: 0, draws: 0 };
      }
      const saved = localStorage.getItem('caro_match_stats');
      return saved ? JSON.parse(saved) : { wins: 0, losses: 0, draws: 0 };
    } catch {
      return { wins: 0, losses: 0, draws: 0 };
    }
  });

  // Match history log stored in localStorage with session reset on first launch, but retained on reload
  const [matchHistory, setMatchHistory] = useState<MatchRecord[]>(() => {
    try {
      const saved = localStorage.getItem('caro_match_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const recordedWinRef = useRef(false);

  useEffect(() => {
    if (winner !== null && !recordedWinRef.current) {
      recordedWinRef.current = true;

      // Update score stats for all modes
      setMatchStats((prev) => {
        const next = { ...prev };
        if (settings.mode === 'PVC') {
          if (winner === settings.playerSymbol) {
            next.wins += 1;
          } else if (winner === 'DRAW') {
            next.draws += 1;
          } else {
            next.losses += 1;
          }
        } else {
          if (winner === 'X') {
            next.wins += 1;
          } else if (winner === 'O') {
            next.losses += 1;
          } else if (winner === 'DRAW') {
            next.draws += 1;
          }
        }
        try {
          localStorage.setItem('caro_match_stats', JSON.stringify(next));
        } catch {
          // Ignore
        }
        return next;
      });

      // Push to match history for ALL modes (PVC, PVP, CVC)
      const modeLabel =
        settings.mode === 'PVP'
          ? '2 Người'
          : settings.mode === 'CVC'
            ? 'Máy đấu Máy'
            : 'Người đấu máy';

      const diffLabel =
        settings.mode === 'PVP'
          ? 'PVP'
          : settings.mode === 'CVC'
            ? `X(${settings.cvcDifficultyX}) vs O(${settings.cvcDifficultyO})`
            : settings.difficulty;

      const newRecord: MatchRecord = {
        id: Math.random().toString(36).substring(2, 9),
        date: new Date().toLocaleDateString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }),
        mode: modeLabel,
        difficulty: diffLabel,
        boardSize: settings.boardSize,
        winner: winner,
        totalMoves: moves.length,
        moves: [...moves],
      };

      setMatchHistory((prev) => {
        const updated = [newRecord, ...prev].slice(0, 50); // Keep last 50 matches
        try {
          localStorage.setItem('caro_match_history', JSON.stringify(updated));
        } catch {
          // Ignore
        }
        return updated;
      });
    }
    if (winner === null) {
      recordedWinRef.current = false;
    }
  }, [winner, settings, moves]);

  const handleResetStats = () => {
    const reset = { wins: 0, losses: 0, draws: 0 };
    setMatchStats(reset);
    setMatchHistory([]);
    try {
      localStorage.setItem('caro_match_stats', JSON.stringify(reset));
      localStorage.setItem('caro_match_history', JSON.stringify([]));
    } catch {
      // Ignore
    }
  };

  const handleClearHistory = () => {
    setMatchHistory([]);
    try {
      localStorage.setItem('caro_match_history', JSON.stringify([]));
    } catch {
      // Ignore
    }
  };

  const [sidebarTab, setSidebarTab] = useState<'controls' | 'stats'>('controls');
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isCvCrunning, setIsCvCrunning] = useState(false);
  const [isWinnerModalDismissed, setIsWinnerModalDismissed] = useState(false);
  const [isGameStarted, setIsGameStarted] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(settings.turnTimer || 0);
  const [hintResult, setHintResult] = useState<HintResult | null>(null);
  const [isBenchmarkOpen, setIsBenchmarkOpen] = useState<boolean>(false);
  const [selectedReplayMatch, setSelectedReplayMatch] = useState<MatchRecord | null>(null);

  // Real-time evaluation probabilities (X vs O)
  const evalProb = useMemo(() => {
    return getEvaluationProbability(board, settings.winCondition);
  }, [board, settings.winCondition]);

  // AI Strategic Move Hint
  const handleGetHint = useCallback(() => {
    if (winner !== null || isAiThinking) return;
    const res = getHintMove(board, currentTurn, settings.winCondition);
    setHintResult(res);
  }, [board, currentTurn, settings.winCondition, winner, isAiThinking]);

  // Reset board with optional new size
  const handleReset = useCallback((newSize?: number) => {
    const size = newSize ?? settings.boardSize;
    if (newSize) {
      setSettings((prev) => ({ ...prev, boardSize: newSize }));
    }
    setBoard(Array.from({ length: size }, () => Array(size).fill(null)));
    setCurrentTurn('X');
    setWinner(null);
    setWinningLine(null);
    setMoves([]);
    setLastMove(null);
    setAiStats(null);
    setIsAiThinking(false);
    aiProcessingRef.current = false;
    setIsCvCrunning(false);
    setIsWinnerModalDismissed(false);
    setHintResult(null);
    setWinReason(null);
    setTimeLeft(settings.turnTimer || 0);
    setIsGameStarted(false);
    soundFx.playClick(settings.soundEnabled);
  }, [settings.boardSize, settings.soundEnabled, settings.turnTimer]);

  // Start new match
  const handleStartGame = useCallback(() => {
    handleReset();
    setIsGameStarted(true);
    if (settings.mode === 'CVC') {
      setIsCvCrunning(true);
    }
    soundFx.playClick(settings.soundEnabled);
  }, [handleReset, settings.mode, settings.soundEnabled]);

  // Cancel current match and return to preparation
  const handleCancelGame = useCallback(() => {
    handleReset();
    setIsGameStarted(false);
    setIsCvCrunning(false);
    soundFx.playClick(settings.soundEnabled);
  }, [handleReset, settings.soundEnabled]);

  // Reset timer on turn or move change
  useEffect(() => {
    setTimeLeft(settings.turnTimer || 0);
  }, [currentTurn, moves.length, settings.turnTimer]);

  // Countdown turn timer effect
  useEffect(() => {
    // Do NOT count down if timer is disabled (0), or match is over, or match hasn't started yet
    if (winner !== null || settings.turnTimer === 0 || !isGameStarted || moves.length === 0) return;

    // In PVC mode, only count down on player's turn
    if (settings.mode === 'PVC' && currentTurn !== settings.playerSymbol) {
      return;
    }
    if (settings.mode === 'CVC' && !isCvCrunning) {
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Timeout! Current player loses due to time out
          const timeoutWinner = currentTurn === 'X' ? 'O' : 'X';
          setWinReason('TIMEOUT');
          setWinner(timeoutWinner);
          soundFx.playWin(settings.soundEnabled);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentTurn, winner, settings.turnTimer, settings.mode, settings.playerSymbol, settings.soundEnabled, isCvCrunning, moves.length, isGameStarted]);

  // Handle cell placement
  const makeMove = useCallback(
    (row: number, col: number, player: Player) => {
      if (board[row][col] !== null || winner !== null) return;

      setHintResult(null);
      const newBoard = board.map((r, ri) =>
        r.map((cell, ci) => (ri === row && ci === col ? player : cell))
      );

      setBoard(newBoard);
      setLastMove({ row, col });
      soundFx.playPlace(player, settings.soundEnabled);

      const newMove: Move = { row, col, player, timestamp: Date.now() };
      const updatedMoves = [...moves, newMove];
      setMoves(updatedMoves);

      // Check win
      const winCheck = checkWin(newBoard, settings.winCondition);
      if (winCheck.winner) {
        setWinReason('FIVE_IN_A_ROW');
        setWinner(winCheck.winner);
        setWinningLine({ cells: winCheck.line, direction: 'win' });
        soundFx.playWin(settings.soundEnabled);
        setIsCvCrunning(false);
        return;
      }

      if (isBoardFull(newBoard)) {
        setWinner('DRAW');
        setIsCvCrunning(false);
        return;
      }

      // Switch turn
      setCurrentTurn(player === 'X' ? 'O' : 'X');
    },
    [board, winner, settings.winCondition, settings.soundEnabled, moves]
  );

  // AI Move execution ref to prevent duplicate triggers
  const aiProcessingRef = useRef(false);

  useEffect(() => {
    if (winner !== null || !isGameStarted) return;

    const isAiPlayer =
      (settings.mode === 'CVC' && isCvCrunning) ||
      (settings.mode === 'PVC' && currentTurn !== settings.playerSymbol);

    if (isAiPlayer && !aiProcessingRef.current) {
      aiProcessingRef.current = true;
      setIsAiThinking(true);

      const diffToUse =
        settings.mode === 'CVC'
          ? currentTurn === 'X'
            ? settings.cvcDifficultyX
            : settings.cvcDifficultyO
          : settings.difficulty;

      const delay =
        diffToUse === 'easy'
          ? 1200
          : diffToUse === 'medium'
            ? 2200
            : diffToUse === 'hard'
              ? 3800
              : diffToUse === 'expert'
                ? 5500
                : 7000; // 7 seconds for Master (2500 Elo)

      const timer = setTimeout(() => {
        try {
          const { row, col, stats } = findBestMove(board, currentTurn, diffToUse, settings.winCondition);
          setAiStats(stats);
          makeMove(row, col, currentTurn);
        } finally {
          setIsAiThinking(false);
          aiProcessingRef.current = false;
        }
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [board, currentTurn, settings, winner, makeMove, isCvCrunning, isGameStarted]);

  // CvC loop effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (settings.mode === 'CVC' && isCvCrunning && winner === null && !aiProcessingRef.current) {
      interval = setInterval(() => {
        // Triggers AI turn via effect
      }, 700);
    }
    return () => clearInterval(interval);
  }, [settings.mode, isCvCrunning, winner]);

  // Undo move
  const handleUndo = () => {
    if (moves.length === 0 || isAiThinking || winner !== null) return;

    const undoCount = settings.mode === 'PVC' && moves.length >= 2 ? 2 : 1;
    const newMoves = moves.slice(0, moves.length - undoCount);

    const size = settings.boardSize;
    const newBoard = Array.from({ length: size }, () => Array(size).fill(null));
    newMoves.forEach((m) => {
      newBoard[m.row][m.col] = m.player;
    });

    setBoard(newBoard);
    setMoves(newMoves);
    setLastMove(newMoves.length > 0 ? { row: newMoves[newMoves.length - 1].row, col: newMoves[newMoves.length - 1].col } : null);
    setWinner(null);
    setWinningLine(null);
    setHintResult(null);
    setTimeLeft(settings.turnTimer || 30);
    setCurrentTurn(newMoves.length > 0 ? (newMoves[newMoves.length - 1].player === 'X' ? 'O' : 'X') : 'X');
    soundFx.playClick(settings.soundEnabled);
  };

  const handleCellClick = (row: number, col: number) => {
    if (settings.mode === 'CVC' || isAiThinking || winner !== null) return;
    if (settings.mode === 'PVC' && currentTurn !== settings.playerSymbol) return;
    if (!isGameStarted) {
      setIsGameStarted(true);
    }
    makeMove(row, col, currentTurn);
  };

  const getDifficultyNameVN = (diff: string) => {
    switch (diff) {
      case 'easy': return 'Dễ';
      case 'medium': return 'Trung bình';
      case 'hard': return 'Khó';
      case 'expert': return 'Siêu khó';
      case 'master': return 'Bậc thầy';
      default: return diff;
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors relative"
      style={{
        backgroundImage: `radial-gradient(ellipse at 50% -20%, ${theme.bgGlow}, transparent 70%)`,
      }}
    >
      <Navbar
        onOpenRules={() => setIsRulesOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 flex flex-col items-center justify-center">
        {/* Status banner */}
        <div className="mb-2 flex items-center justify-between gap-3 px-4 py-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs w-full max-w-2xl">
          {winner === null ? (
            !isGameStarted ? (
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 py-0.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.primaryColor }} />
                <span>Trận đấu chưa bắt đầu</span>
              </div>
            ) : (
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <span className="flex items-center gap-2">
                    Lượt đi:
                    <span
                      className="font-bold px-2 py-0.5 rounded-lg border transition-all text-xs"
                      style={{
                        backgroundColor: currentTurn === 'X' ? `${theme.xColor}18` : `${theme.oColor}18`,
                        color: currentTurn === 'X' ? theme.xColor : theme.oColor,
                        borderColor: currentTurn === 'X' ? `${theme.xColor}50` : `${theme.oColor}50`,
                      }}
                    >
                      Người chơi {currentTurn}
                    </span>
                  </span>
                  {isAiThinking && (
                    <span className="flex items-center gap-2 text-xs font-semibold animate-pulse" style={{ color: theme.primaryColor }}>
                      <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: theme.primaryColor }} />
                      AI đang tính toán ({getDifficultyNameVN(settings.mode === 'CVC' ? (currentTurn === 'X' ? settings.cvcDifficultyX : settings.cvcDifficultyO) : settings.difficulty)})...
                    </span>
                  )}
                </div>

                {/* Turn Countdown Timer */}
                {settings.turnTimer > 0 && (
                  <div
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-all ${
                      timeLeft <= 5 && moves.length > 0
                        ? 'bg-rose-500/20 text-rose-500 border-rose-500/50 animate-pulse'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                    title={moves.length === 0 ? "Thời gian sẽ đếm ngược sau khi đi nước đầu tiên" : "Thời gian còn lại cho lượt đi hiện tại"}
                  >
                    <Timer className="w-3.5 h-3.5" style={{ color: timeLeft <= 5 && moves.length > 0 ? '#f43f5e' : theme.primaryColor }} />
                    <span>{moves.length === 0 ? `${settings.turnTimer}s` : `${timeLeft}s`}</span>
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold py-0.5">
              <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
              {winner === 'DRAW' ? (
                <span className="text-slate-700 dark:text-slate-300">Trận đấu kết thúc hòa!</span>
              ) : (
                <span>
                  Người chơi{' '}
                  <strong style={{ color: winner === 'X' ? theme.xColor : theme.oColor }}>
                    {winner}
                  </strong>{' '}
                  chiến thắng {winReason === 'TIMEOUT' ? '(Đối thủ hết giờ)!' : 'ván cờ Caro!'}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Real-time Advantage Evaluation Bar */}
        <EvaluationBar
          percentX={evalProb.percentX}
          percentO={evalProb.percentO}
          scoreX={evalProb.scoreX}
          leadPlayer={evalProb.leadPlayer}
        />

        {/* AI Strategic Hint Notice */}
        {hintResult && (
          <div className="w-full max-w-2xl mb-2.5 p-2.5 px-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 flex items-start gap-2 shadow-sm animate-fade-in">
            <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="font-bold flex items-center justify-between text-amber-200">
                <span>Gợi ý nước đi tối ưu: Ô hàng {hintResult.row}, cột {hintResult.col}</span>
                <button
                  onClick={() => setHintResult(null)}
                  className="text-slate-400 hover:text-slate-200 text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <p className="mt-0.5 text-slate-300">{hintResult.explanation}</p>
            </div>
          </div>
        )}

        {/* View Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full items-start justify-center">
          {/* Left / Center: Game Board */}
          <div className="lg:col-span-8 flex flex-col items-center justify-center">
            <GameBoard
              board={board}
              onCellClick={handleCellClick}
              winningLine={winningLine}
              lastMove={lastMove}
              hintCell={hintResult ? { row: hintResult.row, col: hintResult.col } : null}
              disabled={winner !== null || isAiThinking}
            />
          </div>

          {/* Right Sidebar: Compact Unified Controls & Stats */}
          <div className="lg:col-span-4 flex flex-col gap-2.5 items-center lg:items-stretch w-full max-w-md">
            {/* Sidebar Tab Switcher */}
            <div className="flex items-center p-1 bg-white/90 dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 w-full shadow-xs">
              <button
                onClick={() => setSidebarTab('controls')}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  sidebarTab === 'controls'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
                style={{
                  color: sidebarTab === 'controls' ? theme.primaryColor : undefined,
                }}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Cài Đặt</span>
              </button>
              <button
                onClick={() => setSidebarTab('stats')}
                className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  sidebarTab === 'stats'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
                style={{
                  color: sidebarTab === 'stats' ? theme.primaryColor : undefined,
                }}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Thống Kê AI</span>
                {moves.length > 0 && (
                  <span
                    className="text-[10px] px-1.5 py-0.2 rounded-full font-mono text-white"
                    style={{ backgroundColor: theme.primaryColor }}
                  >
                    {moves.length}
                  </span>
                )}
              </button>
            </div>

            {/* Tab View Content */}
            {sidebarTab === 'controls' ? (
              <GameControls
                settings={settings}
                onUpdateSettings={(newSet) => setSettings((prev) => ({ ...prev, ...newSet }))}
                onUndo={handleUndo}
                canUndo={moves.length > 0}
                isAiThinking={isAiThinking}
                isCvCrunning={isCvCrunning}
                onToggleCvC={() => setIsCvCrunning(!isCvCrunning)}
                onReset={(newSize) => handleReset(newSize)}
                onGetHint={handleGetHint}
                onOpenBenchmark={() => setIsBenchmarkOpen(true)}
                isHintDisabled={!isGameStarted || winner !== null || (settings.mode === 'PVC' && currentTurn !== settings.playerSymbol) || settings.mode === 'CVC'}
                isGameStarted={isGameStarted}
                isGameOver={winner !== null}
                onStartGame={handleStartGame}
                onCancelGame={handleCancelGame}
              />
            ) : (
              <StatsPanel
                stats={aiStats}
                moves={moves}
                matchStats={matchStats}
                onResetStats={handleResetStats}
                onOpenHistory={() => setIsHistoryOpen(true)}
              />
            )}
          </div>
        </div>
      </main>

      {/* Rules Modal, Winner Modal, History Modal & Theme Customizer Modal */}
      <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
      <WinnerModal
        winner={winner !== null && !isWinnerModalDismissed ? winner : null}
        onReset={() => {
          setIsWinnerModalDismissed(false);
          handleStartGame();
        }}
        onClose={() => {
          setIsWinnerModalDismissed(true);
        }}
        totalMoves={moves.length}
        winReason={winReason}
      />
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={matchHistory}
        onClearHistory={handleClearHistory}
        onSelectReplay={(match) => {
          setIsHistoryOpen(false);
          setSelectedReplayMatch(match);
        }}
      />
      <BenchmarkModal
        isOpen={isBenchmarkOpen}
        onClose={() => setIsBenchmarkOpen(false)}
        board={board}
        winCondition={settings.winCondition}
      />
      <ReplayModal
        isOpen={selectedReplayMatch !== null}
        onClose={() => setSelectedReplayMatch(null)}
        match={selectedReplayMatch}
      />
      <ThemeModal />

      {/* Footer */}
      <footer className="py-2.5 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
        Trò Chơi Caro · Mô Phỏng Thuật Toán Minimax & Cắt Tỉa Alpha-Beta · Giao Diện: {theme.name}
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <GameApp />
    </ThemeProvider>
  );
}
