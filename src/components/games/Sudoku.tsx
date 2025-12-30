'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RotateCcw, Check, Play } from 'lucide-react'

interface SudokuProps {
  difficulty?: 'easy' | 'medium' | 'hard'
  onSolved?: () => void
}

const DIFFICULTY_LEVELS = {
  easy: 40,
  medium: 50,
  hard: 60
}

export default function Sudoku({ difficulty = 'medium', onSolved }: SudokuProps) {
  const [board, setBoard] = useState<(number | null)[][]>(createEmptyBoard())
  const [solution, setSolution] = useState<(number | null)[][]>(createEmptyBoard())
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null)
  const [initialBoard, setInitialBoard] = useState<(number | null)[][]>(createEmptyBoard())
  const [isSolved, setIsSolved] = useState(false)
  const [timer, setTimer] = useState(0)
  const [isTimerRunning, setIsTimerRunning] = useState(false)

  useEffect(() => {
    startNewGame()
  }, [difficulty])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isTimerRunning && !isSolved) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1)
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isTimerRunning, isSolved])

  const createEmptyBoard = () => {
    return Array(9).fill(null).map(() => Array(9).fill(null))
  }

  const isValidSudoku = (board: (number | null)[][], row: number, col: number, num: number) => {
    // Check row
    for (let x = 0; x < 9; x++) {
      if (board[row][x] === num) return false
    }

    // Check column
    for (let x = 0; x < 9; x++) {
      if (board[x][col] === num) return false
    }

    // Check 3x3 box
    const startRow = Math.floor(row / 3) * 3
    const startCol = Math.floor(col / 3) * 3

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[startRow + i][startCol + j] === num) return false
      }
    }

    return true
  }

  const solveSudoku = (board: (number | null)[][]): (number | null)[][] | null => {
    const newBoard = board.map(row => [...row])

    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (newBoard[row][col] === null) {
          for (let num = 1; num <= 9; num++) {
            if (isValidSudoku(newBoard, row, col, num)) {
              newBoard[row][col] = num

              const result = solveSudoku(newBoard)
              if (result) return result

              newBoard[row][col] = null
            }
          }
          return null
        }
      }
    }

    return newBoard
  }

  const generatePuzzle = () => {
    const emptyBoard = createEmptyBoard()
    const solvedBoard = solveSudoku(emptyBoard)

    if (!solvedBoard) return { puzzle: emptyBoard, solution: emptyBoard }

    const puzzle = solvedBoard.map(row => [...row])
    const cellsToRemove = DIFFICULTY_LEVELS[difficulty]

    let removed = 0
    while (removed < cellsToRemove) {
      const row = Math.floor(Math.random() * 9)
      const col = Math.floor(Math.random() * 9)

      if (puzzle[row][col] !== null) {
        puzzle[row][col] = null
        removed++
      }
    }

    return { puzzle, solution: solvedBoard }
  }

  const startNewGame = () => {
    const { puzzle, solution: sol } = generatePuzzle()
    setBoard(puzzle)
    setSolution(sol)
    setInitialBoard(puzzle.map(row => [...row]))
    setSelectedCell(null)
    setIsSolved(false)
    setTimer(0)
    setIsTimerRunning(true)
  }

  const handleCellClick = (row: number, col: number) => {
    if (isSolved || initialBoard[row][col] !== null) return
    setSelectedCell({ row, col })
  }

  const handleNumberInput = (num: number) => {
    if (!selectedCell || isSolved) return

    const { row, col } = selectedCell
    const newBoard = board.map(r => [...r])
    newBoard[row][col] = num
    setBoard(newBoard)

    // Check if solved
    if (isBoardComplete(newBoard)) {
      setIsSolved(true)
      setIsTimerRunning(false)
      if (onSolved) {
        onSolved()
      }
    }
  }

  const handleClearCell = () => {
    if (!selectedCell || isSolved) return

    const { row, col } = selectedCell
    const newBoard = board.map(r => [...r])
    newBoard[row][col] = null
    setBoard(newBoard)
  }

  const isBoardComplete = (currentBoard: (number | null)[][]) => {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const cell = currentBoard[row][col]
        if (cell === null) return false
        if (!isValidSudoku(currentBoard.map(r => [...r], r => r.map((c, ci) => ci === col ? null : c)), row, col, cell)) {
          return false
        }
      }
    }
    return true
  }

  const getNotes = (row: number, col: number): number[] => {
    const used = new Set<number>()

    // Check row
    for (let x = 0; x < 9; x++) {
      if (board[row][x]) used.add(board[row][x]!)
    }

    // Check column
    for (let x = 0; x < 9; x++) {
      if (board[x][col]) used.add(board[x][col]!)
    }

    // Check box
    const startRow = Math.floor(row / 3) * 3
    const startCol = Math.floor(col / 3) * 3

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[startRow + i][startCol + j]) {
          used.add(board[startRow + i][startCol + j]!)
        }
      }
    }

    const possible: number[] = []
    for (let i = 1; i <= 9; i++) {
      if (!used.has(i)) possible.push(i)
    }

    return possible
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">Sudoku</CardTitle>
              <CardDescription>Fill the grid with numbers 1-9. No repeats in row, column, or 3x3 box!</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline">
                Difficulty: <span className="ml-1 capitalize">{difficulty}</span>
              </Badge>
              {isSolved && (
                <Badge className="bg-green-500 hover:bg-green-600">
                  <Check className="w-3 h-3 mr-1" />
                  Solved!
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Timer and Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-2xl font-mono font-semibold">
                {formatTime(timer)}
              </div>
              <Badge variant="outline">
                {difficulty}
              </Badge>
            </div>
            <div className="flex gap-2">
              <Button onClick={startNewGame} variant="outline" size="sm">
                <Play className="w-4 h-4 mr-1" />
                New Game
              </Button>
              <Button onClick={startNewGame} variant="outline" size="sm">
                <RotateCcw className="w-4 h-4 mr-1" />
                Reset
              </Button>
            </div>
          </div>

          {/* Sudoku Grid */}
          <div className="flex justify-center">
            <div className="grid grid-cols-9 gap-0 border-2 border-gray-800">
              {board.map((row, rowIndex) =>
                row.map((cell, colIndex) => (
                  <button
                    key={`${rowIndex}-${colIndex}`}
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                    disabled={isSolved || initialBoard[rowIndex][colIndex] !== null}
                    className={`
                      w-12 h-12 flex items-center justify-center text-xl font-semibold border
                      ${initialBoard[rowIndex][colIndex] !== null ? 'bg-gray-200 font-bold text-gray-800' : 'bg-white'}
                      ${selectedCell?.row === rowIndex && selectedCell?.col === colIndex ? 'bg-blue-200' : ''}
                      ${cell ? 'hover:bg-gray-100' : 'hover:bg-blue-50'}
                      disabled:hover:bg-gray-200
                      ${colIndex % 3 === 2 && colIndex < 8 ? 'border-r-2 border-r-gray-800' : 'border-r border-r-gray-300'}
                      ${rowIndex % 3 === 2 && rowIndex < 8 ? 'border-b-2 border-b-gray-800' : 'border-b border-b-gray-300'}
                    `}
                  >
                    {cell || ''}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Number Pad */}
          {!isSolved && selectedCell && (
            <div className="space-y-4">
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                  <Button
                    key={num}
                    onClick={() => handleNumberInput(num)}
                    variant="outline"
                    className="w-12 h-12 text-xl font-semibold"
                  >
                    {num}
                  </Button>
                ))}
              </div>

              {selectedCell && (
                <div className="flex justify-center gap-2">
                  <Button
                    onClick={handleClearCell}
                    variant="outline"
                    className="w-20"
                  >
                    Clear
                  </Button>
                </div>
              )}

              {selectedCell && !initialBoard[selectedCell.row][selectedCell.col] && (
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-2">Possible numbers:</div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {getNotes(selectedCell.row, selectedCell.col).map(num => (
                      <Badge key={num} variant="outline" className="text-sm">
                        {num}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {isSolved && (
            <div className="text-center p-6 bg-green-50 rounded-lg border-2 border-green-500">
              <Check className="w-12 h-12 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-green-600">Puzzle Solved!</p>
              <p className="text-lg text-green-700">Time: {formatTime(timer)}</p>
              <Button onClick={startNewGame} className="mt-4" size="lg">
                Play Again
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
