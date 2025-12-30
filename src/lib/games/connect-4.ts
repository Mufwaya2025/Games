export type Cell = 'R' | 'Y' | null
export type Board = Cell[][]
export type Player = 'R' | 'Y'

export interface Connect4State {
  board: Board
  currentPlayer: Player
  winner: Player | 'draw' | null
  isGameOver: boolean
  winningLine: { row: number; col: number }[] | null
  moveHistory: number[]
}

const ROWS = 6
const COLS = 7

export class Connect4 {
  private state: Connect4State

  constructor() {
    this.state = this.getInitialState()
  }

  private getInitialState(): Connect4State {
    // Initialize empty board
    const board: Board = Array(ROWS)
      .fill(null)
      .map(() => Array(COLS).fill(null))

    return {
      board,
      currentPlayer: 'R',
      winner: null,
      isGameOver: false,
      winningLine: null,
      moveHistory: []
    }
  }

  getState(): Connect4State {
    return {
      board: this.state.board.map(row => [...row]),
      currentPlayer: this.state.currentPlayer,
      winner: this.state.winner,
      isGameOver: this.state.isGameOver,
      winningLine: this.state.winningLine ? [...this.state.winningLine] : null,
      moveHistory: [...this.state.moveHistory]
    }
  }

  makeMove(col: number): boolean {
    if (this.state.isGameOver) {
      return false
    }

    if (col < 0 || col >= COLS) {
      return false
    }

    // Find the lowest empty row in the column
    let row = -1
    for (let r = ROWS - 1; r >= 0; r--) {
      if (this.state.board[r][col] === null) {
        row = r
        break
      }
    }

    if (row === -1) {
      // Column is full
      return false
    }

    // Make the move
    this.state.board[row][col] = this.state.currentPlayer
    this.state.moveHistory.push(col)

    // Check for winner
    const winningLine = this.checkWinner(row, col)
    if (winningLine) {
      this.state.winner = this.state.currentPlayer
      this.state.winningLine = winningLine
      this.state.isGameOver = true
    } else if (this.state.moveHistory.length === ROWS * COLS) {
      // Draw
      this.state.winner = 'draw'
      this.state.isGameOver = true
    } else {
      // Switch player
      this.state.currentPlayer = this.state.currentPlayer === 'R' ? 'Y' : 'R'
    }

    return true
  }

  private checkWinner(row: number, col: number): { row: number; col: number }[] | null {
    const board = this.state.board
    const player = this.state.currentPlayer

    // Check all four directions: horizontal, vertical, diagonal, anti-diagonal
    const directions = [
      { dr: 0, dc: 1 },  // Horizontal
      { dr: 1, dc: 0 },  // Vertical
      { dr: 1, dc: 1 },  // Diagonal
      { dr: 1, dc: -1 }  // Anti-diagonal
    ]

    for (const { dr, dc } of directions) {
      const line = this.findConsecutive(row, col, dr, dc, player)
      if (line.length >= 4) {
        return line
      }
    }

    return null
  }

  private findConsecutive(
    startRow: number,
    startCol: number,
    dr: number,
    dc: number,
    player: Player
  ): { row: number; col: number }[] {
    const board = this.state.board
    const line: { row: number; col: number }[] = []

    // Check in positive direction
    let r = startRow
    let c = startCol
    while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
      line.push({ row: r, col: c })
      r += dr
      c += dc
    }

    // Check in negative direction (skip start cell as it's already counted)
    r = startRow - dr
    c = startCol - dc
    while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
      line.unshift({ row: r, col: c })
      r -= dr
      c -= dc
    }

    return line
  }

  undoMove(): boolean {
    if (this.state.moveHistory.length === 0) {
      return false
    }

    const lastCol = this.state.moveHistory.pop()!

    // Find and remove the top piece in the column
    for (let r = 0; r < ROWS; r++) {
      if (this.state.board[r][lastCol] !== null) {
        this.state.board[r][lastCol] = null
        break
      }
    }

    this.state.winner = null
    this.state.winningLine = null
    this.state.isGameOver = false
    this.state.currentPlayer = this.state.currentPlayer === 'R' ? 'Y' : 'R'

    return true
  }

  reset(): void {
    this.state = this.getInitialState()
  }

  loadState(state: Connect4State): void {
    this.state = {
      board: state.board.map(row => [...row]),
      currentPlayer: state.currentPlayer,
      winner: state.winner,
      isGameOver: state.isGameOver,
      winningLine: state.winningLine ? [...state.winningLine] : null,
      moveHistory: [...state.moveHistory]
    }
  }

  // Get available moves (columns with at least one empty cell)
  getAvailableMoves(): number[] {
    const moves: number[] = []

    for (let c = 0; c < COLS; c++) {
      if (this.state.board[0][c] === null) {
        moves.push(c)
      }
    }

    return moves
  }

  // AI move using minimax algorithm with alpha-beta pruning
  getBestMove(depth: number = 6): number {
    const availableMoves = this.getAvailableMoves()

    if (availableMoves.length === 0) {
      return -1
    }

    // Center column is generally a good first move
    if (this.state.moveHistory.length === 0) {
      return Math.floor(COLS / 2)
    }

    let bestScore = -Infinity
    let bestMove = availableMoves[0]

    for (const col of availableMoves) {
      // Make move
      const row = this.getDropRow(col)
      this.state.board[row][col] = this.state.currentPlayer
      this.state.moveHistory.push(col)

      const score = this.minimax(depth - 1, -Infinity, Infinity, false)

      // Undo move
      this.state.board[row][col] = null
      this.state.moveHistory.pop()

      if (score > bestScore) {
        bestScore = score
        bestMove = col
      }
    }

    return bestMove
  }

  private getDropRow(col: number): number {
    for (let r = ROWS - 1; r >= 0; r--) {
      if (this.state.board[r][col] === null) {
        return r
      }
    }
    return -1
  }

  private minimax(depth: number, alpha: number, beta: number, isMaximizing: boolean): number {
    // Check terminal state
    if (this.state.winner) {
      return this.state.winner === this.state.currentPlayer ? 1000 : -1000
    }

    if (this.state.isGameOver || depth === 0) {
      return this.evaluateBoard()
    }

    const availableMoves = this.getAvailableMoves()

    if (isMaximizing) {
      let maxScore = -Infinity
      for (const col of availableMoves) {
        const row = this.getDropRow(col)
        if (row === -1) continue

        this.state.board[row][col] = this.state.currentPlayer
        this.state.moveHistory.push(col)

        const score = this.minimax(depth - 1, alpha, beta, false)

        this.state.board[row][col] = null
        this.state.moveHistory.pop()

        maxScore = Math.max(score, maxScore)
        alpha = Math.max(alpha, score)

        if (beta <= alpha) {
          break
        }
      }
      return maxScore
    } else {
      let minScore = Infinity
      const opponent = this.state.currentPlayer === 'R' ? 'Y' : 'R'

      for (const col of availableMoves) {
        const row = this.getDropRow(col)
        if (row === -1) continue

        this.state.board[row][col] = opponent
        this.state.moveHistory.push(col)

        const score = this.minimax(depth - 1, alpha, beta, true)

        this.state.board[row][col] = null
        this.state.moveHistory.pop()

        minScore = Math.min(score, minScore)
        beta = Math.min(beta, score)

        if (beta <= alpha) {
          break
        }
      }
      return minScore
    }
  }

  private evaluateBoard(): number {
    // Simple heuristic: count potential winning lines
    const board = this.state.board
    const player = this.state.currentPlayer
    const opponent = player === 'R' ? 'Y' : 'R'

    let score = 0

    // Evaluate all possible lines
    const directions = [
      { dr: 0, dc: 1 },  // Horizontal
      { dr: 1, dc: 0 },  // Vertical
      { dr: 1, dc: 1 },  // Diagonal
      { dr: 1, dc: -1 }  // Anti-diagonal
    ]

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        for (const { dr, dc } of directions) {
          score += this.evaluateLine(r, c, dr, dc, player, opponent)
        }
      }
    }

    return score
  }

  private evaluateLine(
    startRow: number,
    startCol: number,
    dr: number,
    dc: number,
    player: Player,
    opponent: Player
  ): number {
    const board = this.state.board
    let playerCount = 0
    let opponentCount = 0
    let emptyCount = 0

    for (let i = 0; i < 4; i++) {
      const r = startRow + i * dr
      const c = startCol + i * dc

      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) {
        return 0
      }

      if (board[r][c] === player) {
        playerCount++
      } else if (board[r][c] === opponent) {
        opponentCount++
      } else {
        emptyCount++
      }
    }

    if (opponentCount > 0) {
      return 0
    }

    // Score based on player's pieces
    if (playerCount === 4) {
      return 1000
    } else if (playerCount === 3 && emptyCount === 1) {
      return 10
    } else if (playerCount === 2 && emptyCount === 2) {
      return 1
    }

    return 0
  }
}

// Factory function to create a new game
export function createConnect4Game(): Connect4 {
  return new Connect4()
}

// Helper function to check if a move is valid
export function isValidMove(board: Board, col: number): boolean {
  if (col < 0 || col >= COLS) {
    return false
  }

  return board[0][col] === null
}

// Helper function to check if game is over
export function isGameOver(board: Board): { winner: Player | 'draw' | null; winningLine: { row: number; col: number }[] | null } {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = board[r][c]
      if (!cell) continue

      const directions = [
        { dr: 0, dc: 1 },
        { dr: 1, dc: 0 },
        { dr: 1, dc: 1 },
        { dr: 1, dc: -1 }
      ]

      for (const { dr, dc } of directions) {
        let line: { row: number; col: number }[] = [{ row: r, col: c }]

        for (let i = 1; i < 4; i++) {
          const nr = r + i * dr
          const nc = c + i * dc

          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === cell) {
            line.push({ row: nr, col: nc })
          } else {
            break
          }
        }

        if (line.length >= 4) {
          return { winner: cell, winningLine: line }
        }
      }
    }
  }

  // Check for draw
  const isFull = board.every(row => row.every(cell => cell !== null))
  if (isFull) {
    return { winner: 'draw', winningLine: null }
  }

  return { winner: null, winningLine: null }
}

// Helper function to get available moves
export function getAvailableMoves(board: Board): number[] {
  const moves: number[] = []

  for (let c = 0; c < COLS; c++) {
    if (board[0][c] === null) {
      moves.push(c)
    }
  }

  return moves
}
