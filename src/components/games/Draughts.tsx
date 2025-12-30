'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, RotateCcw, Users } from 'lucide-react'
import { io, Socket } from 'socket.io-client'

type PieceType = 'regular' | 'king'
type Player = 'red' | 'black' | null
type Board = (Piece | null)[][]

interface Piece {
  player: Player
  type: PieceType
}

interface DraughtsProps {
  roomId?: string
  onGameOver?: (winner: string | null) => void
  onMove?: (move: any) => void
}

const BOARD_SIZE = 8

export default function Draughts({ roomId: propRoomId, onGameOver, onMove }: DraughtsProps) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [board, setBoard] = useState<Board>(() => initializeBoard())
  const [currentPlayer, setCurrentPlayer] = useState<Player>('red')
  const [winner, setWinner] = useState<Player | null>(null)
  const [playerColor, setPlayerColor] = useState<Player>('red')
  const [selectedPiece, setSelectedPiece] = useState<{ row: number; col: number } | null>(null)
  const [validMoves, setValidMoves] = useState<Array<{ row: number; col: number; isJump: boolean }>>([])
  const [isConnected, setIsConnected] = useState(false)
  const [roomId, setRoomId] = useState<string | null>(propRoomId || null)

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
      setPlayerColor(data.players[0]?.id === socketInstance.id ? 'red' : 'black')
    })

    socketInstance.on('game:updated', (data: any) => {
      if (data.gameState.board) {
        setBoard(data.gameState.board)
        setCurrentPlayer(data.gameState.currentPlayer)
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

  const initializeBoard = (): Board => {
    const board: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null))

    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if ((row + col) % 2 === 1) {
          if (row < 3) {
            board[row][col] = { player: 'black', type: 'regular' }
          } else if (row > 4) {
            board[row][col] = { player: 'red', type: 'regular' }
          }
        }
      }
    }

    return board
  }

  const getValidMoves = useCallback((row: number, col: number, currentBoard: Board) => {
    const piece = currentBoard[row][col]
    if (!piece || piece.player !== currentPlayer) return []

    const moves: Array<{ row: number; col: number; isJump: boolean }> = []
    const directions = piece.player === 'red' ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]

    // If king, can move both directions
    if (piece.type === 'king') {
      directions.push(...(piece.player === 'red' ? [[1, -1], [1, 1]] : [[-1, -1], [-1, 1]]))
    }

    for (const [dRow, dCol] of directions) {
      const newRow = row + dRow
      const newCol = col + dCol

      // Regular move
      if (isValidPosition(newRow, newCol) && !currentBoard[newRow][newCol]) {
        moves.push({ row: newRow, col: newCol, isJump: false })
      }

      // Jump move
      const jumpRow = row + dRow * 2
      const jumpCol = col + dCol * 2

      if (isValidPosition(jumpRow, jumpCol) && !currentBoard[jumpRow][jumpCol]) {
        const middlePiece = currentBoard[newRow][newCol]
        if (middlePiece && middlePiece.player !== piece.player) {
          moves.push({ row: jumpRow, col: jumpCol, isJump: true })
        }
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

        // Remove jumped piece if applicable
        if (move.isJump) {
          const middleRow = (selectedPiece.row + row) / 2
          const middleCol = (selectedPiece.col + col) / 2
          newBoard[middleRow][middleCol] = null
        }

        // Check for king promotion
        if (movingPiece.player === 'red' && row === 0) {
          movingPiece.type = 'king'
        } else if (movingPiece.player === 'black' && row === BOARD_SIZE - 1) {
          movingPiece.type = 'king'
        }

        setBoard(newBoard)
        setSelectedPiece(null)
        setValidMoves([])

        if (socket && roomId) {
          socket.emit('game:move', {
            from: { row: selectedPiece.row, col: selectedPiece.col },
            to: { row, col },
            isJump: move.isJump
          })
        }

        if (onMove) {
          onMove({ from: selectedPiece, to: { row, col }, isJump: move.isJump })
        }
      } else {
        // Deselect if clicking on invalid cell
        setSelectedPiece(null)
        setValidMoves([])
      }
    } else if (piece && piece.player === currentPlayer) {
      setSelectedPiece({ row, col })
      setValidMoves(getValidMoves(row, col, board))
    }
  }, [board, currentPlayer, playerColor, winner, selectedPiece, validMoves, socket, roomId, onMove, getValidMoves])

  const handleReset = () => {
    setBoard(initializeBoard())
    setCurrentPlayer('red')
    setWinner(null)
    setSelectedPiece(null)
    setValidMoves([])
  }

  const handleCreateRoom = () => {
    if (socket) {
      socket.emit('room:create', { gameType: 'draughts-checkers', roomName: 'Draughts/Checkers', maxPlayers: 2 })
    }
  }

  const isValidPosition = (row: number, col: number) => {
    return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE
  }

  const renderBoard = () => {
    return (
      <div className="inline-block border-4 border-amber-900 rounded-lg overflow-hidden shadow-2xl">
        {board.map((row, rowIndex) => (
          <div key={rowIndex} className="flex">
            {row.map((cell, colIndex) => {
              const isBlackSquare = (rowIndex + colIndex) % 2 === 1
              const isValidMove = validMoves.some(m => m.row === rowIndex && m.col === colIndex)
              const isSelected = selectedPiece?.row === rowIndex && selectedPiece?.col === colIndex

              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                  disabled={winner !== null || currentPlayer !== playerColor}
                  className={`
                    w-12 h-12 flex items-center justify-center transition-all
                    ${isBlackSquare ? 'bg-amber-800' : 'bg-amber-200'}
                    ${isSelected ? 'bg-green-500' : ''}
                    ${isValidMove ? 'bg-green-300 hover:bg-green-400' : ''}
                    disabled:hover:scale-100 hover:scale-105
                  `}
                >
                  {cell && (
                    <div
                      className={`
                        w-10 h-10 rounded-full border-4 shadow-lg transition-all
                        ${cell.player === 'red' ? 'bg-red-500 border-red-700' : 'bg-gray-900 border-gray-800'}
                        ${cell.type === 'king' ? 'ring-2 ring-yellow-400' : ''}
                      `}
                    >
                      {cell.type === 'king' && (
                        <span className="text-yellow-400 text-2xl font-bold">♔</span>
                      )}
                    </div>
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
      return winner === playerColor ? 'You win! 🎉' : `${winner} wins! 🎉`
    }
    return `Current turn: ${currentPlayer === playerColor ? 'Your' : `${currentPlayer}'s`}`
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">Draughts / Checkers</CardTitle>
              <CardDescription>Capture all opponent pieces or block their moves to win!</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant={isConnected ? 'default' : 'destructive'}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </Badge>
              {playerColor && (
                <Badge variant="outline" className={playerColor === 'red' ? 'text-red-600' : 'text-gray-800'}>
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
