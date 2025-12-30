'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, RotateCcw, Users } from 'lucide-react'
import { io, Socket } from 'socket.io-client'

type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king'
type Player = 'white' | 'black' | null

interface Piece {
  type: PieceType
  player: Player
}

interface ChessProps {
  roomId?: string
  onGameOver?: (winner: string | null) => void
  onMove?: (move: any) => void
}

const PIECE_SYMBOLS: Record<PieceType, string> = {
  pawn: '♟',
  rook: '♜',
  knight: '♞',
  bishop: '♝',
  queen: '♛',
  king: '♚'
}

export default function Chess({ roomId: propRoomId, onGameOver, onMove }: ChessProps) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [board, setBoard] = useState<(Piece | null)[][]>(() => initializeBoard())
  const [currentPlayer, setCurrentPlayer] = useState<Player>('white')
  const [winner, setWinner] = useState<Player | 'draw' | null>(null)
  const [playerColor, setPlayerColor] = useState<Player>('white')
  const [selectedPiece, setSelectedPiece] = useState<{ row: number; col: number } | null>(null)
  const [validMoves, setValidMoves] = useState<Array<{ row: number; col: number }>>([])
  const [isConnected, setIsConnected] = useState(false)
  const [roomId, setRoomId] = useState<string | null>(propRoomId || null)
  const [moveHistory, setMoveHistory] = useState<string[]>([])

  useEffect(() => {
    const socketInstance = io('/?XTransformPort=3003', {
      transports: ['websocket']
    })

    socketInstance.on('connect', () => {
      setIsConnected(true)

      const userId = localStorage.getItem('userId') || 'guest'
      const userName = localStorage.getItem('userName') || 'Guest'
      socketInstance.emit('player:join', { userId, name: userName })
    })

    socketInstance.on('room:joined', (data: any) => {
      setRoomId(data.roomId)
      setPlayerColor(data.players[0]?.id === socketInstance.id ? 'white' : 'black')
    })

    socketInstance.on('game:updated', (data: any) => {
      if (data.gameState.board) {
        setBoard(data.gameState.board)
        setCurrentPlayer(data.gameState.currentPlayer)
        setMoveHistory(data.gameState.moveHistory || [])
      }
    })

    socketInstance.on('game:over', (data: any) => {
      setWinner(data.winner)
      if (onGameOver) {
        onGameOver(data.winner)
      }
    })

    socketInstance.on('disconnect', () => {
      setIsConnected(false)
    })

    setSocket(socketInstance)

    return () => {
      socketInstance.disconnect()
    }
  }, [onGameOver])

  const initializeBoard = (): (Piece | null)[][] => {
    const board: (Piece | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null))

    // Black pieces
    board[0] = [
      { type: 'rook', player: 'black' },
      { type: 'knight', player: 'black' },
      { type: 'bishop', player: 'black' },
      { type: 'queen', player: 'black' },
      { type: 'king', player: 'black' },
      { type: 'bishop', player: 'black' },
      { type: 'knight', player: 'black' },
      { type: 'rook', player: 'black' }
    ]
    board[1] = Array(8).fill(null).map(() => ({ type: 'pawn', player: 'black' }))

    // White pieces
    board[7] = [
      { type: 'rook', player: 'white' },
      { type: 'knight', player: 'white' },
      { type: 'bishop', player: 'white' },
      { type: 'queen', player: 'white' },
      { type: 'king', player: 'white' },
      { type: 'bishop', player: 'white' },
      { type: 'knight', player: 'white' },
      { type: 'rook', player: 'white' }
    ]
    board[6] = Array(8).fill(null).map(() => ({ type: 'pawn', player: 'white' }))

    return board
  }

  const getValidMoves = useCallback((row: number, col: number, currentBoard: (Piece | null)[][]) => {
    const piece = currentBoard[row][col]
    if (!piece || piece.player !== currentPlayer) return []

    const moves: Array<{ row: number; col: number }> = []

    const isValidSquare = (r: number, c: number) => {
      return r >= 0 && r < 8 && c >= 0 && c < 8
    }

    const addMoveIfValid = (r: number, c: number) => {
      if (!isValidSquare(r, c)) return false

      const targetPiece = currentBoard[r][c]

      if (!targetPiece) {
        moves.push({ row: r, col: c })
        return true
      } else if (targetPiece.player !== piece.player) {
        moves.push({ row: r, col: c })
        return false
      }

      return false
    }

    switch (piece.type) {
      case 'pawn': {
        const direction = piece.player === 'white' ? -1 : 1
        const startRow = piece.player === 'white' ? 6 : 1

        // Move forward
        if (isValidSquare(row + direction, col) && !currentBoard[row + direction][col]) {
          moves.push({ row: row + direction, col })

          // Double move from start
          if (row === startRow && !currentBoard[row + 2 * direction][col]) {
            moves.push({ row: row + 2 * direction, col })
          }
        }

        // Captures
        if (isValidSquare(row + direction, col - 1)) {
          const target = currentBoard[row + direction][col - 1]
          if (target && target.player !== piece.player) {
            moves.push({ row: row + direction, col: col - 1 })
          }
        }

        if (isValidSquare(row + direction, col + 1)) {
          const target = currentBoard[row + direction][col + 1]
          if (target && target.player !== piece.player) {
            moves.push({ row: row + direction, col: col + 1 })
          }
        }
        break
      }

      case 'rook': {
        // Horizontal and vertical moves
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]]

        for (const [dRow, dCol] of directions) {
          for (let i = 1; i < 8; i++) {
            if (!addMoveIfValid(row + dRow * i, col + dCol * i)) break
          }
        }
        break
      }

      case 'knight': {
        const knightMoves = [
          [-2, -1], [-2, 1], [-1, -2], [-1, 2],
          [1, -2], [1, 2], [2, -1], [2, 1]
        ]

        for (const [dRow, dCol] of knightMoves) {
          addMoveIfValid(row + dRow, col + dCol)
        }
        break
      }

      case 'bishop': {
        // Diagonal moves
        const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]]

        for (const [dRow, dCol] of directions) {
          for (let i = 1; i < 8; i++) {
            if (!addMoveIfValid(row + dRow * i, col + dCol * i)) break
          }
        }
        break
      }

      case 'queen': {
        // All directions (rook + bishop)
        const directions = [
          [0, 1], [0, -1], [1, 0], [-1, 0],
          [1, 1], [1, -1], [-1, 1], [-1, -1]
        ]

        for (const [dRow, dCol] of directions) {
          for (let i = 1; i < 8; i++) {
            if (!addMoveIfValid(row + dRow * i, col + dCol * i)) break
          }
        }
        break
      }

      case 'king': {
        const kingMoves = [
          [0, 1], [0, -1], [1, 0], [-1, 0],
          [1, 1], [1, -1], [-1, 1], [-1, -1]
        ]

        for (const [dRow, dCol] of kingMoves) {
          addMoveIfValid(row + dRow, col + dCol)
        }
        break
      }
    }

    return moves
  }, [currentPlayer])

  const handleCellClick = useCallback((row: number, col: number) => {
    if (winner || currentPlayer !== playerColor) return

    const piece = board[row][col]

    if (selectedPiece) {
      const move = validMoves.find(m => m.row === row && m.col === col)

      if (move) {
        // Execute move
        const newBoard = board.map(r => [...r])
        const movingPiece = newBoard[selectedPiece.row][selectedPiece.col]!

        newBoard[row][col] = movingPiece
        newBoard[selectedPiece.row][selectedPiece.col] = null

        // Pawn promotion
        if (movingPiece.type === 'pawn') {
          if ((movingPiece.player === 'white' && row === 0) ||
              (movingPiece.player === 'black' && row === 7)) {
            movingPiece.type = 'queen'
          }
        }

        const newMoveHistory = [
          ...moveHistory,
          `${movingPiece.player}: ${selectedPiece.row}${selectedPiece.col} -> ${row}${col}`
        ]

        setBoard(newBoard)
        setSelectedPiece(null)
        setValidMoves([])
        setMoveHistory(newMoveHistory)

        if (socket && roomId) {
          socket.emit('game:move', {
            from: { row: selectedPiece.row, col: selectedPiece.col },
            to: { row, col },
            moveHistory: newMoveHistory
          })
        }

        if (onMove) {
          onMove({ from: selectedPiece, to: { row, col } })
        }

        setCurrentPlayer(currentPlayer === 'white' ? 'black' : 'white')
      } else {
        setSelectedPiece(null)
        setValidMoves([])
      }
    } else if (piece && piece.player === currentPlayer) {
      setSelectedPiece({ row, col })
      setValidMoves(getValidMoves(row, col, board))
    }
  }, [board, currentPlayer, playerColor, winner, selectedPiece, validMoves, socket, roomId, onMove, getValidMoves, moveHistory])

  const handleReset = () => {
    setBoard(initializeBoard())
    setCurrentPlayer('white')
    setWinner(null)
    setSelectedPiece(null)
    setValidMoves([])
    setMoveHistory([])
  }

  const handleCreateRoom = () => {
    if (socket) {
      socket.emit('room:create', { gameType: 'chess', roomName: 'Chess', maxPlayers: 2 })
    }
  }

  const renderBoard = () => {
    return (
      <div className="inline-block border-4 border-gray-800 rounded-lg overflow-hidden shadow-2xl">
        {board.map((row, rowIndex) => (
          <div key={rowIndex} className="flex">
            {row.map((cell, colIndex) => {
              const isWhiteSquare = (rowIndex + colIndex) % 2 === 0
              const isValidMove = validMoves.some(m => m.row === rowIndex && m.col === colIndex)
              const isSelected = selectedPiece?.row === rowIndex && selectedPiece?.col === colIndex

              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                  disabled={winner !== null || currentPlayer !== playerColor}
                  className={`
                    w-12 h-12 flex items-center justify-center text-4xl transition-all
                    ${isWhiteSquare ? 'bg-amber-100' : 'bg-amber-700'}
                    ${isSelected ? 'bg-green-500' : ''}
                    ${isValidMove ? 'bg-green-300 hover:bg-green-400' : ''}
                    disabled:hover:scale-100 hover:scale-105
                  `}
                >
                  {cell && (
                    <span className={cell.player === 'white' ? 'text-gray-900' : 'text-gray-100'}>
                      {PIECE_SYMBOLS[cell.type]}
                    </span>
                  )}
                  {isValidMove && !cell && (
                    <div className="w-4 h-4 bg-green-500 rounded-full opacity-60" />
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    )
  }

  const getStatusMessage = () => {
    if (winner) {
      if (winner === 'draw') {
        return "It's a draw!"
      }
      return winner === playerColor ? 'You win! 🎉' : `${winner} wins! 🎉`
    }
    return `Current turn: ${currentPlayer === playerColor ? 'Your' : `${currentPlayer}'s`}`
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">Chess</CardTitle>
              <CardDescription>Outsmart your opponent and capture their king!</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant={isConnected ? 'default' : 'destructive'}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </Badge>
              {playerColor && (
                <Badge variant="outline" className={playerColor === 'white' ? 'text-gray-800' : 'text-gray-400'}>
                  You are: {playerColor}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {!roomId ? (
            <div className="space-y-4">
              <div className="text-center p-8 border-2 border-dashed rounded-lg">
                <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-4">Start a new game</p>
                <Button onClick={handleCreateRoom} size="lg">
                  Create Room
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center">
                <p className="text-2xl font-semibold mb-2">{getStatusMessage()}</p>
                {winner && (
                  <div className="flex items-center justify-center gap-2 text-green-600">
                    <Trophy className="w-6 h-6" />
                    Winner!
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center gap-6">
                {renderBoard()}

                {/* Move History */}
                {moveHistory.length > 0 && (
                  <div className="w-full max-w-md">
                    <div className="text-sm font-semibold mb-2">Move History</div>
                    <div className="bg-muted p-3 rounded-lg max-h-40 overflow-y-auto text-sm">
                      {moveHistory.map((move, idx) => (
                        <div key={idx} className="mb-1">
                          {idx + 1}. {move}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-center gap-4">
                  <Button onClick={handleReset} variant="outline" size="lg">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset Game
                  </Button>
                  {socket && roomId && (
                    <Button
                      onClick={() => socket.emit('game:start')}
                      disabled={winner !== null}
                      size="lg"
                    >
                      Start Multiplayer Game
                    </Button>
                  )}
                </div>

                {roomId && (
                  <div className="text-center text-sm text-muted-foreground">
                    Room ID: <code className="px-2 py-1 bg-muted rounded">{roomId}</code>
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
