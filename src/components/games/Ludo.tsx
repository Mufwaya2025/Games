'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, RotateCcw, Dice1 as Dice, Users } from 'lucide-react'
import { io, Socket } from 'socket.io-client'

interface LudoProps {
  roomId?: string
  onGameOver?: (winner: string | null) => void
  onMove?: (move: any) => void
}

const COLORS = ['red', 'blue', 'green', 'yellow'] as const
const HOME_POSITIONS = {
  red: { row: 6, col: 1 },
  blue: { row: 1, col: 8 },
  green: { row: 8, col: 13 },
  yellow: { row: 13, col: 6 }
}
const START_POSITIONS = {
  red: { row: 6, col: 1 },
  blue: { row: 1, col: 8 },
  green: { row: 8, col: 13 },
  yellow: { row: 13, col: 6 }
}
const FINISH_START = {
  red: { row: 7, col: 7 },
  blue: { row: 7, col: 7 },
  green: { row: 7, col: 7 },
  yellow: { row: 7, col: 7 }
}

export default function Ludo({ roomId: propRoomId, onGameOver, onMove }: LudoProps) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [positions, setPositions] = useState<Record<string, number[][]>>({
    red: [[-1, -1], [-1, -1], [-1, -1], [-1, -1]],
    blue: [[-1, -1], [-1, -1], [-1, -1], [-1, -1]],
    green: [[-1, -1], [-1, -1], [-1, -1], [-1, -1]],
    yellow: [[-1, -1], [-1, -1], [-1, -1], [-1, -1]]
  })
  const [finishedTokens, setFinishedTokens] = useState<Record<string, number>>({
    red: 0,
    blue: 0,
    green: 0,
    yellow: 0
  })
  const [currentPlayer, setCurrentPlayer] = useState<number>(0)
  const [winner, setWinner] = useState<number | null>(null)
  const [playerIndex, setPlayerIndex] = useState<number>(0)
  const [playerColor, setPlayerColor] = useState<string>('red')
  const [diceValue, setDiceValue] = useState<number>(1)
  const [isRolling, setIsRolling] = useState(false)
  const [canMove, setCanMove] = useState<boolean>(false)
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
      const pIndex = data.players.findIndex((p: any) => p.id === socketInstance.id)
      setPlayerIndex(pIndex)
      setPlayerColor(COLORS[pIndex % 4])
    })

    socketInstance.on('game:started', () => {
      resetGame()
    })

    socketInstance.on('game:updated', (data: any) => {
      if (data.gameState.positions) {
        setPositions(data.gameState.positions)
        setCurrentPlayer(data.gameState.currentPlayer)
        setFinishedTokens(data.gameState.finishedTokens || {})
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

  const resetGame = () => {
    setPositions({
      red: [[-1, -1], [-1, -1], [-1, -1], [-1, -1]],
      blue: [[-1, -1], [-1, -1], [-1, -1], [-1, -1]],
      green: [[-1, -1], [-1, -1], [-1, -1], [-1, -1]],
      yellow: [[-1, -1], [-1, -1], [-1, -1], [-1, -1]]
    })
    setFinishedTokens({ red: 0, blue: 0, green: 0, yellow: 0 })
    setCurrentPlayer(0)
    setWinner(null)
    setDiceValue(1)
    setIsRolling(false)
    setCanMove(false)
  }

  const rollDice = useCallback(() => {
    if (isRolling || winner !== null || currentPlayer !== playerIndex || !socket || !roomId) return

    setIsRolling(true)
    setCanMove(false)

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

        // Check if player can move any token
        const currentPositions = positions[playerColor]
        const canMoveAny = currentPositions.some((pos, idx) =>
          canMoveToken(pos, finalValue, playerColor)
        )

        if (!canMoveAny) {
          // No valid moves, pass turn
          setTimeout(() => {
            setCurrentPlayer((currentPlayer + 1) % 4)
            socket.emit('game:move', { pass: true })
          }, 1000)
        } else {
          setCanMove(true)
        }

        socket.emit('game:move', { dice: finalValue })
        if (onMove) {
          onMove({ dice: finalValue, player: playerIndex })
        }
      }
    }, 100)
  }, [isRolling, winner, currentPlayer, playerIndex, positions, playerColor, socket, roomId, onMove])

  const canMoveToken = (pos: number[], dice: number, color: string) => {
    // If token is in base (-1, -1), need 6 to start
    if (pos[0] === -1 && pos[1] === -1) {
      return dice === 6
    }

    // Token is on board
    return true
  }

  const moveToken = (tokenIndex: number) => {
    if (!canMove || winner !== null || currentPlayer !== playerIndex) return

    const color = playerColor
    const pos = positions[color][tokenIndex]
    const newPos = calculateNewPosition(pos, diceValue, color)

    const newPositions = { ...positions }
    newPositions[color][tokenIndex] = newPos

    // Check for captures
    Object.entries(newPositions).forEach(([otherColor, otherPos]) => {
      if (otherColor !== color) {
        otherPos.forEach((p, idx) => {
          if (p[0] === newPos[0] && p[1] === newPos[1]) {
            // Capture!
            newPositions[otherColor][idx] = [-1, -1]
          }
        })
      }
    })

    // Check if token reached home
    const newFinishedTokens = { ...finishedTokens }
    if (newPos[0] === 7 && newPos[1] === 7) {
      newFinishedTokens[color]++
    }

    setPositions(newPositions)
    setFinishedTokens(newFinishedTokens)
    setCanMove(false)

    // Check for win
    if (newFinishedTokens[color] === 4) {
      setWinner(playerIndex)
      if (onGameOver) {
        onGameOver(playerIndex)
      }
    }

    socket.emit('game:move', {
      color,
      tokenIndex,
      newPosition: newPos
    })

    // Pass turn (unless rolled 6)
    if (diceValue !== 6) {
      setCurrentPlayer((currentPlayer + 1) % 4)
    }
  }

  const calculateNewPosition = (pos: number[], dice: number, color: string) => {
    // Simple implementation - in real Ludo, tokens follow a specific path
    if (pos[0] === -1 && pos[1] === -1) {
      return START_POSITIONS[color]
    }

    // Move dice steps (simplified - real implementation would track path)
    const path = generatePath(color)
    const currentIndex = path.findIndex(p => p[0] === pos[0] && p[1] === pos[1])
    const nextIndex = currentIndex + dice

    if (nextIndex >= path.length) {
      return [7, 7] // Home
    }

    return path[nextIndex]
  }

  const generatePath = (color: string) => {
    // Simplified path - in real Ludo, each color has a specific path
    const basePath = [
      [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
      [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
      [0, 7], [0, 8],
      [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
      [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
      [7, 14],
      [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
      [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
      [14, 7], [14, 6],
      [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
      [8, 5], [8, 4], [8, 3], [8, 2], [8, 1],
      [7, 1],
      [7, 2], [7, 3], [7, 4], [7, 5], [7, 6],
      [7, 7]
    ]
    return basePath
  }

  const handleReset = () => {
    resetGame()
  }

  const handleCreateRoom = () => {
    if (socket) {
      socket.emit('room:create', { gameType: 'ludo', roomName: 'Ludo', maxPlayers: 4 })
    }
  }

  const renderBoard = () => {
    const board = []

    for (let row = 0; row < 15; row++) {
      const rowCells = []

      for (let col = 0; col < 15; col++) {
        let cellContent = null
        let cellColor = 'bg-white'

        // Home bases
        if (row < 6 && col < 6) {
          cellColor = 'bg-red-200'
        } else if (row < 6 && col > 8) {
          cellColor = 'bg-green-200'
        } else if (row > 8 && col < 6) {
          cellColor = 'bg-blue-200'
        } else if (row > 8 && col > 8) {
          cellColor = 'bg-yellow-200'
        }

        // Home position
        if (row === 7 && col === 7) {
          cellColor = 'bg-purple-200'
        }

        // Path cells
        if ((row === 6 || row === 8) && col >= 1 && col <= 13) {
          cellColor = 'bg-gray-100'
        } else if ((col === 6 || col === 8) && row >= 1 && row <= 13) {
          cellColor = 'bg-gray-100'
        } else if (row === 7 && col >= 1 && col <= 13) {
          cellColor = 'bg-gray-100'
        } else if (col === 7 && row >= 1 && row <= 13) {
          cellColor = 'bg-gray-100'
        }

        // Render tokens
        Object.entries(positions).forEach(([color, posArray]) => {
          posArray.forEach((pos, idx) => {
            if (pos[0] === row && pos[1] === col) {
              const isPlayerToken = color === playerColor
              const canMoveTokenNow = canMove && currentPlayer === playerIndex && isPlayerToken

              cellContent = (
                <div
                  key={`${color}-${idx}`}
                  onClick={() => isPlayerToken && canMoveTokenNow && moveToken(idx)}
                  className={`
                    w-8 h-8 rounded-full border-2 shadow-lg
                    ${color === 'red' ? 'bg-red-500 border-red-700' : ''}
                    ${color === 'blue' ? 'bg-blue-500 border-blue-700' : ''}
                    ${color === 'green' ? 'bg-green-500 border-green-700' : ''}
                    ${color === 'yellow' ? 'bg-yellow-400 border-yellow-600' : ''}
                    ${canMoveTokenNow ? 'cursor-pointer hover:scale-110 ring-2 ring-green-500' : ''}
                  `}
                />
              )
            }
          })
        })

        rowCells.push(
          <div
            key={`${row}-${col}`}
            className={`w-8 h-8 border border-gray-300 flex items-center justify-center ${cellColor}`}
          >
            {cellContent}
          </div>
        )
      }

      board.push(
        <div key={row} className="flex">
          {rowCells}
        </div>
      )
    }

    return board
  }

  const getStatusMessage = () => {
    if (winner !== null) {
      return winner === playerIndex ? 'You win! 🎉' : `Player ${winner + 1} (${COLORS[winner]}) wins! 🎉`
    }
    return currentPlayer === playerIndex ? 'Your turn' : `Player ${currentPlayer + 1} (${COLORS[currentPlayer]})'s turn`
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">Ludo</CardTitle>
              <CardDescription>Get all 4 tokens to the center home to win!</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant={isConnected ? 'default' : 'destructive'}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </Badge>
              <Badge variant="outline" className={`text-${playerColor}-600`}>
                You are: {playerColor}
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

              <div className="space-y-6">
                {/* Dice */}
                <div className="flex items-center justify-center gap-6">
                  <div className={`w-20 h-20 rounded-lg flex items-center justify-center text-4xl font-bold transition-all ${
                    isRolling ? 'animate-pulse bg-gradient-to-r from-red-500 to-yellow-500' : 'bg-gradient-to-r from-blue-500 to-purple-500'
                  } text-white`}>
                    {diceValue}
                  </div>
                  <Button
                    onClick={rollDice}
                    disabled={isRolling || winner !== null || currentPlayer !== playerIndex || canMove}
                    size="lg"
                    className="h-16 px-8"
                  >
                    <Dice className="w-6 h-6 mr-2" />
                    {isRolling ? 'Rolling...' : canMove ? 'Move Token' : 'Roll Dice'}
                  </Button>
                </div>

                {/* Board */}
                <div className="flex flex-col items-center gap-0">
                  {renderBoard()}
                </div>

                {/* Finished tokens */}
                <div className="flex justify-center gap-4">
                  {COLORS.map(color => (
                    <div key={color} className="flex items-center gap-2">
                      <Badge variant="outline" className={`bg-${color}-100 text-${color}-800`}>
                        {color}: {finishedTokens[color]}/4
                      </Badge>
                    </div>
                  ))}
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
