import { BoardState, Player, AIStats, Difficulty, HintResult, BenchmarkResult } from '../types/game';

// Helper to check if coordinates are within board bounds
export function isValidCoord(row: number, col: number, size: number): boolean {
  return row >= 0 && row < size && col >= 0 && col < size;
}

// Check for winning condition on the board
export function checkWin(board: BoardState, winLen: number = 5): { winner: Player | null; line: [number, number][] } {
  const size = board.length;

  const directions = [
    { dr: 0, dc: 1, name: 'horizontal' },   // Horizontal
    { dr: 1, dc: 0, name: 'vertical' },     // Vertical
    { dr: 1, dc: 1, name: 'diagonal_down' },// Diagonal \
    { dr: 1, dc: -1, name: 'diagonal_up' }  // Diagonal /
  ];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const player = board[r][c];
      if (!player) continue;

      for (const { dr, dc } of directions) {
        let count = 0;
        const line: [number, number][] = [];
        let currentR = r;
        let currentC = c;

        while (
          isValidCoord(currentR, currentC, size) &&
          board[currentR][currentC] === player &&
          count < winLen
        ) {
          line.push([currentR, currentC]);
          count++;
          currentR += dr;
          currentC += dc;
        }

        if (count >= winLen) {
          return { winner: player, line };
        }
      }
    }
  }

  return { winner: null, line: [] };
}

// Check if board is full
export function isBoardFull(board: BoardState): boolean {
  const size = board.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === null) return false;
    }
  }
  return true;
}

// Get candidate moves (pruned to top 12-16 most promising cells depending on master depth)
export function getCandidateMoves(board: BoardState, isMaster: boolean = false): { row: number; col: number }[] {
  const size = board.length;
  const candidatesMap = new Map<string, { row: number; col: number; score: number }>();

  let hasStones = false;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] !== null) {
        hasStones = true;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (isValidCoord(nr, nc, size) && board[nr][nc] === null) {
              const key = `${nr},${nc}`;
              const distToCenter = Math.abs(nr - size / 2) + Math.abs(nc - size / 2);
              const isDirectNeighbor = Math.abs(dr) <= 1 && Math.abs(dc) <= 1;
              const bonus = isDirectNeighbor ? 12 : 4;
              if (!candidatesMap.has(key)) {
                candidatesMap.set(key, { row: nr, col: nc, score: 30 - distToCenter + bonus });
              } else {
                candidatesMap.get(key)!.score += bonus;
              }
            }
          }
        }
      }
    }
  }

  if (!hasStones) {
    const center = Math.floor(size / 2);
    return [{ row: center, col: center }];
  }

  const sorted = Array.from(candidatesMap.values()).sort((a, b) => b.score - a.score);
  const limit = isMaster ? 16 : 12; // Master gets slightly broader candidate search (16 cells)
  return sorted.slice(0, limit).map((m) => ({ row: m.row, col: m.col }));
}

// Heuristic Evaluation function for Caro / Gomoku
export function evaluateBoard(board: BoardState, aiPlayer: Player, winLen: number = 5): number {
  let score = 0;
  const size = board.length;

  const SCORES = {
    WIN: 10000000,
    OPEN_FOUR: 100000,
    CLOSED_FOUR: 10000,
    OPEN_THREE: 10000,
    CLOSED_THREE: 1000,
    OPEN_TWO: 100,
    CLOSED_TWO: 10,
  };

  const directions = [
    { dr: 0, dc: 1 },
    { dr: 1, dc: 0 },
    { dr: 1, dc: 1 },
    { dr: 1, dc: -1 },
  ];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const player = board[r][c];
      if (!player) continue;

      const multiplier = player === aiPlayer ? 1 : -1.25; // Slightly stricter defense weighting

      for (const { dr, dc } of directions) {
        const prevR = r - dr;
        const prevC = c - dc;
        if (isValidCoord(prevR, prevC, size) && board[prevR][prevC] === player) {
          continue;
        }

        let count = 0;
        let currR = r;
        let currC = c;
        while (isValidCoord(currR, currC, size) && board[currR][currC] === player) {
          count++;
          currR += dr;
          currC += dc;
        }

        const openBefore = isValidCoord(prevR, prevC, size) && board[prevR][prevC] === null;
        const openAfter = isValidCoord(currR, currC, size) && board[currR][currC] === null;
        const openEnds = (openBefore ? 1 : 0) + (openAfter ? 1 : 0);

        if (count >= winLen) {
          score += multiplier * SCORES.WIN;
        } else if (count === 4) {
          if (openEnds === 2) score += multiplier * SCORES.OPEN_FOUR;
          else if (openEnds === 1) score += multiplier * SCORES.CLOSED_FOUR;
        } else if (count === 3) {
          if (openEnds === 2) score += multiplier * SCORES.OPEN_THREE;
          else if (openEnds === 1) score += multiplier * SCORES.CLOSED_THREE;
        } else if (count === 2) {
          if (openEnds === 2) score += multiplier * SCORES.OPEN_TWO;
          else if (openEnds === 1) score += multiplier * SCORES.CLOSED_TWO;
        }
      }
    }
  }

  return score;
}

interface MinimaxResult {
  score: number;
  bestMove: { row: number; col: number } | null;
  nodes: number;
}

// Transposition Table (Memoization cache for board states)
const transpositionTable = new Map<string, { score: number; depth: number; bestMove: { row: number; col: number } | null }>();

function getBoardHash(board: BoardState, maximizing: boolean): string {
  let str = maximizing ? '1' : '0';
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {
      const cell = board[r][c];
      if (cell) str += cell;
      else str += '.';
    }
  }
  return str;
}

// Minimax with Alpha-Beta Pruning & Transposition Table Memoization
function minimax(
  board: BoardState,
  depth: number,
  alpha: number,
  beta: number,
  maximizingPlayer: boolean,
  aiPlayer: Player,
  humanPlayer: Player,
  winLen: number,
  state: { nodes: number },
  isMaster: boolean
): MinimaxResult {
  state.nodes++;

  const hash = getBoardHash(board, maximizingPlayer);
  const cached = transpositionTable.get(hash);
  if (cached && cached.depth >= depth) {
    return { score: cached.score, bestMove: cached.bestMove, nodes: state.nodes };
  }

  const { winner } = checkWin(board, winLen);
  if (winner === aiPlayer) return { score: 10000000 + depth, bestMove: null, nodes: state.nodes };
  if (winner === humanPlayer) return { score: -(10000000 + depth), bestMove: null, nodes: state.nodes };
  if (isBoardFull(board) || depth === 0) {
    return { score: evaluateBoard(board, aiPlayer, winLen), bestMove: null, nodes: state.nodes };
  }

  const candidates = getCandidateMoves(board, isMaster);
  if (candidates.length === 0) {
    return { score: 0, bestMove: null, nodes: state.nodes };
  }

  let bestMove = candidates[0];
  let bestScore = maximizingPlayer ? -Infinity : Infinity;

  if (maximizingPlayer) {
    for (const move of candidates) {
      board[move.row][move.col] = aiPlayer;
      const evalResult = minimax(board, depth - 1, alpha, beta, false, aiPlayer, humanPlayer, winLen, state, isMaster);
      board[move.row][move.col] = null;

      if (evalResult.score > bestScore) {
        bestScore = evalResult.score;
        bestMove = move;
      }
      alpha = Math.max(alpha, evalResult.score);
      if (beta <= alpha) break;
    }
  } else {
    for (const move of candidates) {
      board[move.row][move.col] = humanPlayer;
      const evalResult = minimax(board, depth - 1, alpha, beta, true, aiPlayer, humanPlayer, winLen, state, isMaster);
      board[move.row][move.col] = null;

      if (evalResult.score < bestScore) {
        bestScore = evalResult.score;
        bestMove = move;
      }
      beta = Math.min(beta, evalResult.score);
      if (beta <= alpha) break;
    }
  }

  transpositionTable.set(hash, { score: bestScore, depth, bestMove });
  if (transpositionTable.size > 15000) {
    transpositionTable.clear();
  }

  return { score: bestScore, bestMove, nodes: state.nodes };
}

// Get AI Best Move based on difficulty
export function findBestMove(
  board: BoardState,
  aiPlayer: Player,
  difficulty: Difficulty,
  winLen: number = 5
): { row: number; col: number; stats: AIStats } {
  const startTime = performance.now();
  const humanPlayer: Player = aiPlayer === 'X' ? 'O' : 'X';
  const isMaster = difficulty === 'master';
  const candidates = getCandidateMoves(board, isMaster);

  if (candidates.length === 0) {
    return { row: Math.floor(board.length / 2), col: Math.floor(board.length / 2), stats: { nodesEvaluated: 0, searchDepth: 0, evaluationScore: 0, timeMs: 0 } };
  }

  if (difficulty === 'easy') {
    if (Math.random() < 0.4) {
      const randMove = candidates[Math.floor(Math.random() * candidates.length)];
      const endTime = performance.now();
      return {
        row: randMove.row,
        col: randMove.col,
        stats: { nodesEvaluated: 1, searchDepth: 1, evaluationScore: 0, timeMs: Math.round(endTime - startTime) }
      };
    }
  }

  let depth = 2;
  if (difficulty === 'medium') depth = 2;
  else if (difficulty === 'hard') depth = 3;
  else if (difficulty === 'expert') depth = 3;
  else if (difficulty === 'master') depth = 4; // Bậc thầy (2500 Elo) search depth 4 with transposition table & top-16 candidates

  const state = { nodes: 0 };
  const result = minimax(board, depth, -Infinity, Infinity, true, aiPlayer, humanPlayer, winLen, state, isMaster);
  const endTime = performance.now();

  const chosenMove = result.bestMove || candidates[0];

  return {
    row: chosenMove.row,
    col: chosenMove.col,
    stats: {
      nodesEvaluated: state.nodes,
      searchDepth: depth,
      evaluationScore: result.score,
      timeMs: Math.round(endTime - startTime),
      lastMoveCoord: { row: chosenMove.row, col: chosenMove.col }
    }
  };
}

// 💡 FEATURE 1: AI Move Hint Generator with Strategy Explanation
export function getHintMove(
  board: BoardState,
  player: Player,
  winLen: number = 5
): HintResult {
  const opponent: Player = player === 'X' ? 'O' : 'X';
  const { row, col, stats } = findBestMove(board, player, 'master', winLen);

  // Analyze tactical reason
  let explanation = 'Chiếm lĩnh vị trí chiến lược để mở rộng kiểm soát bàn cờ.';

  // Check if this move wins immediately
  board[row][col] = player;
  const winCheck = checkWin(board, winLen);
  board[row][col] = null;
  if (winCheck.winner === player) {
    explanation = '⚡ Nước cờ quyết định! Hoàn thành chuỗi 5 quân giành chiến thắng.';
    return { row, col, explanation, score: stats.evaluationScore };
  }

  // Check if opponent could win on next move and this blocks them
  board[row][col] = opponent;
  const blockCheck = checkWin(board, winLen);
  board[row][col] = null;
  if (blockCheck.winner === opponent) {
    explanation = '🛡️ Phòng thủ khẩn cấp! Chặn đứng nước cờ chiến thắng của đối thủ.';
    return { row, col, explanation, score: stats.evaluationScore };
  }

  // Check attack/defense score
  if (stats.evaluationScore >= 80000) {
    explanation = '🔥 Tấn công áp đảo! Tạo thế cờ 4 quân mở không thể phòng thủ.';
  } else if (stats.evaluationScore >= 8000) {
    explanation = '⚔️ Thế cờ chủ động! Mở thế 3 quân liên tiếp tạo thế gọng kìm.';
  } else if (stats.evaluationScore <= -5000) {
    explanation = '🛡️ Phòng ngự chiến thuật! Hóa giải thế tấn công nguy hiểm của đối thủ.';
  } else {
    explanation = '🎯 Chiếm vị trí trung tâm chiến lược để phát triển thế cờ tốt nhất.';
  }

  return {
    row,
    col,
    explanation,
    score: stats.evaluationScore,
  };
}

// 📊 FEATURE 2: Real-time Evaluation Bar (Win Probability X vs O)
export function getEvaluationProbability(
  board: BoardState,
  winLen: number = 5
): { percentX: number; percentO: number; scoreX: number; leadPlayer: Player | 'DRAW' } {
  const winCheck = checkWin(board, winLen);
  if (winCheck.winner === 'X') {
    return { percentX: 100, percentO: 0, scoreX: 10000000, leadPlayer: 'X' };
  }
  if (winCheck.winner === 'O') {
    return { percentX: 0, percentO: 100, scoreX: -10000000, leadPlayer: 'O' };
  }
  if (isBoardFull(board)) {
    return { percentX: 50, percentO: 50, scoreX: 0, leadPlayer: 'DRAW' };
  }

  // Evaluate from perspective of X
  const scoreX = evaluateBoard(board, 'X', winLen);

  // Sigmoid normalizer: score around +- 15,000 gives strong advantage
  const k = 0.00012;
  const probX = 1 / (1 + Math.exp(-scoreX * k));
  let percentX = Math.round(probX * 100);

  // Keep bounded within 5% - 95% unless game is definitively won
  percentX = Math.max(5, Math.min(95, percentX));
  const percentO = 100 - percentX;

  const leadPlayer = percentX > 50 ? 'X' : percentO > 50 ? 'O' : 'DRAW';

  return { percentX, percentO, scoreX, leadPlayer };
}

// 📈 FEATURE 3: Benchmarking Minimax (Pure) vs Alpha-Beta Pruning
export function benchmarkAlgorithms(
  board: BoardState,
  depth: number = 2,
  winLen: number = 5
): BenchmarkResult {
  const aiPlayer: Player = 'X';
  const humanPlayer: Player = 'O';

  // 1. Pure Minimax without Alpha-Beta Cutoffs
  function pureMinimax(
    b: BoardState,
    d: number,
    maximizing: boolean,
    state: { nodes: number }
  ): number {
    state.nodes++;
    const { winner } = checkWin(b, winLen);
    if (winner === aiPlayer) return 10000000 + d;
    if (winner === humanPlayer) return -(10000000 + d);
    if (isBoardFull(b) || d === 0) return evaluateBoard(b, aiPlayer, winLen);

    const candidates = getCandidateMoves(b, false);
    let best = maximizing ? -Infinity : Infinity;

    for (const move of candidates) {
      b[move.row][move.col] = maximizing ? aiPlayer : humanPlayer;
      const val = pureMinimax(b, d - 1, !maximizing, state);
      b[move.row][move.col] = null;
      best = maximizing ? Math.max(best, val) : Math.min(best, val);
    }
    return best;
  }

  // Measure Pure Minimax
  const statePure = { nodes: 0 };
  const t0 = performance.now();
  pureMinimax(board, depth, true, statePure);
  const t1 = performance.now();
  const minimaxTimeMs = Math.round((t1 - t0) * 10) / 10;

  // Measure Alpha-Beta Pruned Minimax (clear cache first for clean benchmark)
  transpositionTable.clear();
  const stateAB = { nodes: 0 };
  const t2 = performance.now();
  minimax(board, depth, -Infinity, Infinity, true, aiPlayer, humanPlayer, winLen, stateAB, false);
  const t3 = performance.now();
  const alphaBetaTimeMs = Math.round((t3 - t2) * 10) / 10;

  const prunedNodes = Math.max(0, statePure.nodes - stateAB.nodes);
  const prunedPercent = statePure.nodes > 0 ? Math.round((prunedNodes / statePure.nodes) * 1000) / 10 : 0;
  const speedup = alphaBetaTimeMs > 0 ? Math.round((minimaxTimeMs / alphaBetaTimeMs) * 10) / 10 : 1;

  return {
    minimaxNodes: statePure.nodes,
    alphaBetaNodes: stateAB.nodes,
    prunedNodes,
    prunedPercent,
    minimaxTimeMs,
    alphaBetaTimeMs,
    speedup,
  };
}
