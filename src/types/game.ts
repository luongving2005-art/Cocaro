export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type BoardState = CellValue[][];

export type GameMode = 'PVC' | 'PVP' | 'CVC'; // Player vs CPU, Player vs Player, CPU vs CPU
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert' | 'master';

export type GameState = 'TITLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export interface Move {
  row: number;
  col: number;
  player: Player;
  timestamp: number;
}

export interface WinningLine {
  cells: [number, number][];
  direction: string;
}

export interface AIStats {
  nodesEvaluated: number;
  searchDepth: number;
  evaluationScore: number;
  timeMs: number;
  lastMoveCoord?: { row: number; col: number };
}

export interface HintResult {
  row: number;
  col: number;
  explanation: string;
  score: number;
}

export interface BenchmarkResult {
  minimaxNodes: number;
  alphaBetaNodes: number;
  prunedNodes: number;
  prunedPercent: number;
  minimaxTimeMs: number;
  alphaBetaTimeMs: number;
  speedup: number;
}

export interface GameSettings {
  boardSize: number; // e.g. 10, 12, 15
  winCondition: number; // usually 5 for caro, or 3 for 3x3
  mode: GameMode;
  difficulty: Difficulty;
  cvcDifficultyX: Difficulty;
  cvcDifficultyO: Difficulty;
  playerSymbol: Player; // X goes first
  allowUndo: boolean;
  soundEnabled: boolean;
  turnTimer: number; // 0 = unlimited, 30 = 30s, 60 = 60s
}
