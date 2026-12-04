export type Side = 'r' | 'b'; // r: 红方（下方）, b: 黑方（上方）

export type PieceType = 'K' | 'A' | 'E' | 'H' | 'R' | 'C' | 'P';

export interface XPiece {
  side: Side;
  type: PieceType;
  label: string;
}

export type XBoard = (XPiece | null)[][]; // 10 行 x 9 列

export function createInitialXiangqiBoard(): XBoard {
  const board: XBoard = Array.from({ length: 10 }, () => Array(9).fill(null));
  const backRow: Array<{ type: PieceType; rLabel: string; bLabel: string }> = [
    { type: 'R', rLabel: '車', bLabel: '車' },
    { type: 'H', rLabel: '馬', bLabel: '馬' },
    { type: 'E', rLabel: '相', bLabel: '象' },
    { type: 'A', rLabel: '仕', bLabel: '士' },
    { type: 'K', rLabel: '帥', bLabel: '將' },
    { type: 'A', rLabel: '仕', bLabel: '士' },
    { type: 'E', rLabel: '相', bLabel: '象' },
    { type: 'H', rLabel: '馬', bLabel: '馬' },
    { type: 'R', rLabel: '車', bLabel: '車' },
  ];

  backRow.forEach((p, c) => {
    board[0][c] = { side: 'b', type: p.type, label: p.bLabel };
    board[9][c] = { side: 'r', type: p.type, label: p.rLabel };
  });

  board[2][1] = { side: 'b', type: 'C', label: '炮' };
  board[2][7] = { side: 'b', type: 'C', label: '炮' };
  board[7][1] = { side: 'r', type: 'C', label: '炮' };
  board[7][7] = { side: 'r', type: 'C', label: '炮' };

  [0, 2, 4, 6, 8].forEach((c) => {
    board[3][c] = { side: 'b', type: 'P', label: '卒' };
    board[6][c] = { side: 'r', type: 'P', label: '兵' };
  });

  return board;
}

export function cloneBoard(board: XBoard): XBoard {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 10 && c >= 0 && c < 9;
}

function inPalace(side: Side, r: number, c: number): boolean {
  if (c < 3 || c > 5) return false;
  return side === 'r' ? r >= 7 && r <= 9 : r >= 0 && r <= 2;
}

/**
 * 获取某位置棋子的伪合法走法（未过滤送将/将帅照面）
 */
function getPseudoMoves(board: XBoard, r: number, c: number): Array<[number, number]> {
  const piece = board[r][c];
  if (!piece) return [];
  const moves: Array<[number, number]> = [];
  const { side, type } = piece;

  const canLand = (nr: number, nc: number) =>
    inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc]!.side !== side);

  if (type === 'K') {
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].forEach(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      if (inPalace(side, nr, nc) && canLand(nr, nc)) moves.push([nr, nc]);
    });
  } else if (type === 'A') {
    [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ].forEach(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      if (inPalace(side, nr, nc) && canLand(nr, nc)) moves.push([nr, nc]);
    });
  } else if (type === 'E') {
    // 象/相走田，不可过河，塞象眼检测
    [
      [2, 2],
      [2, -2],
      [-2, 2],
      [-2, -2],
    ].forEach(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      const er = r + dr / 2;
      const ec = c + dc / 2;
      const riverOk = side === 'r' ? nr >= 5 : nr <= 4;
      if (inBounds(nr, nc) && riverOk && !board[er][ec] && canLand(nr, nc)) {
        moves.push([nr, nc]);
      }
    });
  } else if (type === 'H') {
    // 马走日，别马腿检测
    const steps: Array<[number, number, number, number]> = [
      [-2, -1, -1, 0],
      [-2, 1, -1, 0],
      [2, -1, 1, 0],
      [2, 1, 1, 0],
      [-1, -2, 0, -1],
      [1, -2, 0, -1],
      [-1, 2, 0, 1],
      [1, 2, 0, 1],
    ];
    steps.forEach(([dr, dc, lr, lc]) => {
      const nr = r + dr;
      const nc = c + dc;
      if (inBounds(nr, nc) && !board[r + lr][c + lc] && canLand(nr, nc)) {
        moves.push([nr, nc]);
      }
    });
  } else if (type === 'R') {
    // 车走直线
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].forEach(([dr, dc]) => {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        if (!board[nr][nc]) {
          moves.push([nr, nc]);
        } else {
          if (board[nr][nc]!.side !== side) moves.push([nr, nc]);
          break;
        }
        nr += dr;
        nc += dc;
      }
    });
  } else if (type === 'C') {
    // 炮：直走，隔一子翻山吃子
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].forEach(([dr, dc]) => {
      let nr = r + dr;
      let nc = c + dc;
      let jumped = false;
      while (inBounds(nr, nc)) {
        if (!jumped) {
          if (!board[nr][nc]) {
            moves.push([nr, nc]);
          } else {
            jumped = true;
          }
        } else {
          if (board[nr][nc]) {
            if (board[nr][nc]!.side !== side) moves.push([nr, nc]);
            break;
          }
        }
        nr += dr;
        nc += dc;
      }
    });
  } else if (type === 'P') {
    // 兵/卒：未过河只能前进，过河可左右
    const forward = side === 'r' ? -1 : 1;
    const crossed = side === 'r' ? r <= 4 : r >= 5;
    if (canLand(r + forward, c)) moves.push([r + forward, c]);
    if (crossed) {
      if (canLand(r, c - 1)) moves.push([r, c - 1]);
      if (canLand(r, c + 1)) moves.push([r, c + 1]);
    }
  }

  return moves;
}

/**
 * 检查将帅是否照面（飞将违规）
 */
function kingsFacing(board: XBoard): boolean {
  let redKing: [number, number] | null = null;
  let blackKing: [number, number] | null = null;
  for (let r = 0; r < 10; r++) {
    for (let c = 3; c <= 5; c++) {
      const p = board[r][c];
      if (p?.type === 'K') {
        if (p.side === 'r') redKing = [r, c];
        else blackKing = [r, c];
      }
    }
  }
  if (!redKing || !blackKing || redKing[1] !== blackKing[1]) return false;
  const col = redKing[1];
  for (let r = blackKing[0] + 1; r < redKing[0]; r++) {
    if (board[r][col]) return false;
  }
  return true;
}

/**
 * 判断某方是否正被将军
 */
export function isInCheck(board: XBoard, side: Side): boolean {
  let kingPos: [number, number] | null = null;
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      const p = board[r][c];
      if (p?.side === side && p.type === 'K') {
        kingPos = [r, c];
        break;
      }
    }
  }
  if (!kingPos) return true;
  const enemy: Side = side === 'r' ? 'b' : 'r';
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c]?.side === enemy) {
        const attacks = getPseudoMoves(board, r, c);
        if (attacks.some(([ar, ac]) => ar === kingPos![0] && ac === kingPos![1])) {
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * 获取某颗棋子的全部严格合法走法（不允许将帅照面或主动送将）
 */
export function getLegalMoves(board: XBoard, r: number, c: number): Array<[number, number]> {
  const piece = board[r][c];
  if (!piece) return [];
  const pseudo = getPseudoMoves(board, r, c);
  return pseudo.filter(([nr, nc]) => {
    const next = cloneBoard(board);
    next[nr][nc] = next[r][c];
    next[r][c] = null;
    if (kingsFacing(next)) return false;
    if (isInCheck(next, piece.side)) return false;
    return true;
  });
}

/**
 * 判断某方是否已无合法走法（被将死/困毙）
 */
export function hasAnyLegalMove(board: XBoard, side: Side): boolean {
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c]?.side === side && getLegalMoves(board, r, c).length > 0) {
        return true;
      }
    }
  }
  return false;
}

/**
 * 简易象棋 AI：优先吃子或随机选择合法走法
 */
export function pickXiangqiAIMove(
  board: XBoard,
  aiSide: Side
): { from: [number, number]; to: [number, number] } | null {
  const candidates: Array<{ from: [number, number]; to: [number, number]; score: number }> = [];
  const pieceVal: Record<PieceType, number> = { K: 1000, R: 90, C: 45, H: 40, E: 20, A: 20, P: 10 };

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c]?.side === aiSide) {
        const moves = getLegalMoves(board, r, c);
        for (const [nr, nc] of moves) {
          const target = board[nr][nc];
          const captureScore = target ? pieceVal[target.type] : 0;
          candidates.push({
            from: [r, c],
            to: [nr, nc],
            score: captureScore + Math.random() * 5,
          });
        }
      }
    }
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.score - a.score);
  return { from: candidates[0].from, to: candidates[0].to };
}
