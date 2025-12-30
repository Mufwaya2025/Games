'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, RotateCcw, Dice1 as Dice, Users } from 'lucide-react'
import { io, Socket } from 'socket.io-client'

interface SnakesLaddersProps {
  roomId?: string
  onGameOver?: (winner: string | null) => void
  onMove?: (move: any) => void
}

const BOARD_SIZE = 10
const TOTAL_CELLS = 100

// Define snakes and ladders positions
const SNAKES: Record<number, number> = {
  16: 6, 47: 26, 49: 11, 56: 53, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 98: 78
}

const LADDERS: Record<number, number> = {
  1: 38, 4: 14, 9: 31, 21: 42, 28: 84, 36: 44, 51: 67, 71: 91, 80: 100
}

export default function SnakesAndLadders({ roomId: propRoomId, onGameOver, onMove }: SnakesLaddersProps) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [positions, setPositions] = useState<number[]>([1, 1])
  const [currentPlayer, setCurrentPlayer] = useState<number>(0)
  const [winner, setWinner] = useState<number | null>(null)
  const [playerIndex, setPlayerIndex] = useState<number>(0)
  const [isConnected, setIsConnected] = useState(false)
  const [roomId, setRoomId] = useState<string | null>(propRoomId || null)
  const [diceValue, setDiceValue] = useState<number>(1)
  const [isRolling, setIsRolling] = useState(false)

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
      setPositions(data.gameState.positions)
      setCurrentPlayer(data.gameState.currentPlayer)
      setPlayerIndex(data.players.findIndex((p: any) => p.id === socketInstance.id))
    })

    socketInstance.on('game:started', (data: any) => {
      setPositions(data.gameState.positions)
      setCurrentPlayer(data.gameState.currentPlayer)
      setWinner(null)
    })

    socketInstance.on('game:updated', (data: any) => {
      setPositions(data.gameState.positions)
      setCurrentPlayer(data.gameState.currentPlayer)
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

  const rollDice = useCallback(() => {
    if (isRolling || winner !== null || currentPlayer !== playerIndex || !socket || !roomId) return

    setIsRolling(true)

    // Animate dice
    let rolls = 0
    const maxRolls = 10
    const interval = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 6) + 1)
      rolls++

      if (rolls >= maxRolls) {
        clearInterval(interval)
        setIsRolling(false)

        const finalValue = Math.floor(Math.random() * 6) + 1
        setDiceValue(finalValue)

        socket.emit('game:move', { dice: finalValue })
        if (onMove) {
          onMove({ dice: finalValue, player: playerIndex })
        }
      }
    }, 100)
  }, [isRolling, winner, currentPlayer, playerIndex, socket, roomId, onMove])

  const handleReset = () => {
    setPositions([1, 1])
    setCurrentPlayer(0)
    setWinner(null)
    setDiceValue(1)
  }

  const handleCreateRoom = () => {
    if (socket) {
      socket.emit('room:create', { gameType: 'snakes-and-ladders', roomName: 'Snakes & Ladders', maxPlayers: 4 })
    }
  }

  const getCellContent = (position: number) => {
    // Check if any player is on this cell
    const playersOnCell = positions.map((pos, idx) => ({
      idx,
      position: pos,
      isCurrentPlayer: idx === playerIndex
    })).filter(p => p.position === position)

    if (SNAKES[position]) {
      return { type: 'snake', destination: SNAKES[position] }
    }

    if (LADDERS[position]) {
      return { type: 'ladder', destination: LADDERS[position] }
    }

    if (playersOnCell.length > 0) {
      return { type: 'players', players: playersOnCell }
    }

    return null
  }

  const renderBoard = () => {
    const cells = []
    let position = 100

    for (let row = 0; row < BOARD_SIZE; row++) {
      const rowCells = []
      const isEvenRow = row % 2 === 0

      for (let col = 0; col < BOARD_SIZE; col++) {
        const cellPosition = isEvenRow ? position : position - BOARD_SIZE + col + 1
        const content = getCellContent(cellPosition)

        const isCurrentPlayerCell = positions[playerIndex] === cellPosition
        const isOpponentCell = positions.some((pos, idx) => pos === cellPosition && idx !== playerIndex)

        rowCells.push(
          <div
            key={`${row}-${col}`}
            className={`
              relative w-12 h-12 border border-gray-300 flex items-center justify-center text-xs font-semibold
              ${cellPosition % 2 === 0 ? 'bg-gray-100' : 'bg-white'}
              ${isCurrentPlayerCell ? 'bg-green-200 border-green-500' : ''}
              ${isOpponentCell ? 'bg-red-200' : ''}
              transition-all hover:scale-105
            `}
          >
            <span className="absolute top-0.5 left-0.5 text-[8px] text-gray-500">
              {cellPosition}
            </span>

            {content?.type === 'snake' && (
              <div className="text-red-600 text-lg">🐍</div>
            )}
            {content?.type === 'ladder' && (
              <div className="text-green-600 text-lg">🪜</div>
            )}
            {content?.type === 'players' && (
              <div className="flex flex-wrap gap-1">
                {content.players.map((p: any) => (
                  <div
                    key={p.idx}
                    className={`w-4 h-4 rounded-full ${
                      p.isCurrentPlayer ? 'bg-blue-500' : 'bg-red-500'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )

        if (isEvenRow) {
          position--
        }
      }

      position -= BOARD_SIZE
      cells.push(
        <div key={row} className="flex gap-1">
          {isEvenRow ? rowCells.reverse() : rowCells}
        </div>
      )
    }

    return cells.reverse()
  }

  const getStatusMessage = () => {
    if (winner !== null) {
      return winner === playerIndex ? 'You win! 🎉' : `Player ${winner + 1} wins! 🎉`
    }
    return currentPlayer === playerIndex ? 'Your turn to roll!' : `Player ${currentPlayer + 1}'s turn`
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">Snakes & Ladders</CardTitle>
              <CardDescription>Reach square 100 to win! Avoid snakes and climb ladders!</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant={isConnected ? 'default' : 'destructive'}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </Badge>
              <Badge variant="outline">
                Player {playerIndex + 1}
              </Badge>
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
                {winner !== null && (
                  <div className="flex items-center justify-center gap-2 text-green-600">
                    <Trophy className="w-6 h-6" />
                    Winner!
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center gap-6">
                {/* Dice */}
                <div className="flex items-center gap-6">
                  <div className={`w-20 h-20 rounded-lg flex items-center justify-center text-4xl font-bold transition-all ${
                    isRolling ? 'animate-pulse bg-gradient-to-r from-red-500 to-yellow-500' : 'bg-gradient-to-r from-blue-500 to-purple-500'
                  } text-white`}>
                    {diceValue}
                  </div>
                  <Button
                    onClick={rollDice}
                    disabled={isRolling || winner !== null || currentPlayer !== playerIndex}
                    size="lg"
                    className="h-16 px-8"
                  >
                    <Dice className="w-6 h-6 mr-2" />
                    {isRolling ? 'Rolling...' : 'Roll Dice'}
                  </Button>
                </div>

                {/* Board */}
                <div className="flex flex-col gap-1">
                  {renderBoard()}
                </div>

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
