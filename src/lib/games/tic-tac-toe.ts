export type Cell = 'X' | 'O' | null
export type Board = Cell[]
export type Player = 'X' | 'O'

export interface TicTacToeState {
  board: Board
  currentPlayer: Player
  winner: Player | 'draw' | null
  isGameOver: boolean
  winningLine: number[] | null
  moveHistory: number[]
}

const WINNING_COMBINATIONS = [
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row
  [0, 3, 6], // Left column
  [1, 4, 7], // Middle column
  [2, 5, 8], // Right column
  [0, 4, 8], // Diagonal
  [2, 4, 6]  // Anti-diagonal
]

export class TicTacToe {
  private state: TicTacToeState

  constructor() {
    this.state = this.getInitialState()
  }

  private getInitialState(): TicTacToeState {
    return {
      board: Array(9).fill(null),
      currentPlayer: 'X',
      winner: null,
      isGameOver: false,
      winningLine: null,
      moveHistory: []
    }
  }

  getState(): TicTacToeState {
    return { ...this.state }
  }

  makeMove(index: number): boolean {
    if (this.state.isGameOver) {
      return false
    }

    if (index < 0 || index > 8) {
      return false
    }

    if (this.state.board[index] !== null) {
      return false
    }

    // Make the move
    this.state.board[index] = this.state.currentPlayer
    this.state.moveHistory.push(index)

    // Check for winner
    const winningLine = this.checkWinner()
    if (winningLine) {
      this.state.winner = this.state.currentPlayer
      this.state.winningLine = winningLine
      this.state.isGameOver = true
    } else if (this.state.moveHistory.length === 9) {
      // Draw
      this.state.winner = 'draw'
      this.state.isGameOver = true
    } else {
      // Switch player
      this.state.currentPlayer = this.state.currentPlayer === 'X' ? 'O' : 'X'
    }

    return true
  }

  private checkWinner(): number[] | null {
    const board = this.state.board
    const currentPlayer = this.state.currentPlayer

    for (const combination of WINNING_COMBINATIONS) {
      const [a, b, c] = combination
      if (
        board[a] === currentPlayer &&
        board[b] === currentPlayer &&
        board[c] === currentPlayer
      ) {
        return combination
      }
    }

    return null
  }

  undoMove(): boolean {
    if (this.state.moveHistory.length === 0) {
      return false
    }

    const lastIndex = this.state.moveHistory.pop()!
    this.state.board[lastIndex] = null
    this.state.winner = null
    this.state.winningLine = null
    this.state.isGameOver = false
    this.state.currentPlayer = this.state.currentPlayer === 'X' ? 'O' : 'X'

    return true
  }

  reset(): void {
    this.state = this.getInitialState()
  }

  loadState(state: TicTacToeState): void {
    this.state = { ...state }
  }

  // AI move using minimax algorithm
  getBestMove(): number {
    const availableMoves = this.state.board
      .map((cell, index) => cell === null ? index : null)
      .filter((cell): cell is number => cell !== null)

    if (availableMoves.length === 0) {
      return -1
    }

    // Random move if no strategic advantage
    if (availableMoves.length === 9) {
      // First move: center or corner is best
      const preferredMoves = [4, 0, 2, 6, 8]
      for (const move of preferredMoves) {
        if (this.state.board[move] === null) {
          return move
        }
      }
    }

    let bestScore = -Infinity
    let bestMove = availableMoves[0]

    for (const move of availableMoves) {
      this.state.board[move] = this.state.currentPlayer
      const score = this.minimax(0, false)
      this.state.board[move] = null

      if (score > bestScore) {
        bestScore = score
        bestMove = move
      }
    }

    return bestMove
  }

  private minimax(depth: number, isMaximizing: boolean): number {
    // Check terminal state
    const winner = this.checkWinner()
    if (winner) {
      if (this.state.currentPlayer === 'X') {
        return isMaximizing ? -10 + depth : 10 - depth
      } else {
        return isMaximizing ? 10 - depth : -10 + depth
      }
    }

    if (this.state.moveHistory.length >= 9) {
      return 0 // Draw
    }

    const availableMoves = this.state.board
      .map((cell, index) => cell === null ? index : null)
      .filter((cell): cell is number => cell !== null)

    if (isMaximizing) {
      let maxScore = -Infinity
      for (const move of availableMoves) {
        this.state.board[move] = this.state.currentPlayer
        const score = this.minimax(depth + 1, false)
        this.state.board[move] = null
        maxScore = Math.max(score, maxScore)
      }
      return maxScore
    } else {
      let minScore = Infinity
      const opponent = this.state.currentPlayer === 'X' ? 'O' : 'X'
      for (const move of availableMoves) {
        this.state.board[move] = opponent
        const score = this.minimax(depth + 1, true)
        this.state.board[move] = null
        minScore = Math.min(score, minScore)
      }
      return minScore
    }
  }
}

// Factory function to create a new game
export function createTicTacToeGame(): TicTacToe {
  return new TicTacToe()
}

// Helper function to check if a move is valid
export function isValidMove(board: Board, index: number): boolean {
  return board[index] === null && index >= 0 && index <= 8
}

// Helper function to check if game is over
export function isGameOver(board: Board): { winner: Player | 'draw' | null; winningLine: number[] | null } {
  for (const combination of WINNING_COMBINATIONS) {
    const [a, b, c] = combination
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as Player, winningLine: combination }
    }
  }

  if (board.every(cell => cell !== null)) {
    return { winner: 'draw', winningLine: null }
  }

  return { winner: null, winningLine: null }
}

// Helper function to get available moves
export function getAvailableMoves(board: Board): number[] {
  return board
    .map((cell, index) => cell === null ? index : null)
    .filter((cell): cell is number => cell !== null)
}
