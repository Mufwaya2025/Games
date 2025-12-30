'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, RotateCcw, Users } from 'lucide-react'
import { io, Socket } from 'socket.io-client'

type Player = 'red' | 'yellow' | null
type Board = Player[][]

interface Connect4Props {
  roomId?: string
  onGameOver?: (winner: string | null) => void
  onMove?: (move: any) => void
}

export default function Connect4({ roomId: propRoomId, onGameOver, onMove }: Connect4Props) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [board, setBoard] = useState<Board>(
    Array(6).fill(null).map(() => Array(7).fill(null))
  )
  const [currentPlayer, setCurrentPlayer] = useState<Player>('red')
  const [winner, setWinner] = useState<Player | null>(null)
  const [playerSymbol, setPlayerSymbol] = useState<Player>('red')
  const [isConnected, setIsConnected] = useState(false)
  const [roomId, setRoomId] = useState<string | null>(propRoomId || null)
  const [playerId, setPlayerId] = useState<string | null>(null)
  const [winningCells, setWinningCells] = useState<number[]>([])

  useEffect(() => {
    const socketInstance = io('/?XTransformPort=3003', {
      transports: ['websocket']
    })

    socketInstance.on('connect', () => {
      setIsConnected(true)
      setPlayerId(socketInstance.id)

      const userId = localStorage.getItem('userId') || 'guest'
      const userName = localStorage.getItem('userName') || 'Guest'
      socketInstance.emit('player:join', { userId, name: userName })
    })

    socketInstance.on('room:joined', (data: any) => {
      setRoomId(data.roomId)
      setBoard(data.gameState.board)
      setCurrentPlayer(data.gameState.currentPlayer)
      setPlayerSymbol(data.players[0]?.id === socketInstance.id ? 'red' : 'yellow')
    })

    socketInstance.on('game:started', (data: any) => {
      setBoard(data.gameState.board)
      setCurrentPlayer(data.gameState.currentPlayer)
      setWinner(null)
      setWinningCells([])
    })

    socketInstance.on('game:updated', (data: any) => {
      setBoard(data.gameState.board)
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

  const handleColumnClick = useCallback((column: number) => {
    if (!socket || !roomId || winner || currentPlayer !== playerSymbol) return

    socket.emit('game:move', { column })
    if (onMove) {
      onMove({ column, player: playerSymbol })
    }
  }, [socket, roomId, winner, currentPlayer, playerSymbol, onMove])

  const handleReset = () => {
    setBoard(Array(6).fill(null).map(() => Array(7).fill(null)))
    setCurrentPlayer('red')
    setWinner(null)
    setWinningCells([])
  }

  const handleCreateRoom = () => {
    if (socket) {
      socket.emit('room:create', { gameType: 'connect-4', roomName: 'Connect 4 Game', maxPlayers: 2 })
    }
  }

  const getStatusMessage = () => {
    if (winner) {
      return `Player ${winner === playerSymbol ? 'You' : winner} wins! 🎉`
    }
    return `Current turn: ${currentPlayer === playerSymbol ? 'Your' : `${currentPlayer}'s`}`
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">Connect 4</CardTitle>
              <CardDescription>Connect four discs vertically, horizontally, or diagonally to win!</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant={isConnected ? 'default' : 'destructive'}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </Badge>
              {playerSymbol && (
                <Badge variant="outline" className={playerSymbol === 'red' ? 'text-red-600' : 'text-yellow-600'}>
                  You are: {playerSymbol}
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

              <div className="flex flex-col items-center gap-4">
                <div className="bg-blue-600 p-3 rounded-lg shadow-lg">
                  {board.map((row, rowIndex) => (
                    <div key={rowIndex} className="flex gap-2">
                      {row.map((cell, colIndex) => (
                        <button
                          key={colIndex}
                          onClick={() => handleColumnClick(colIndex)}
                          disabled={!!winner || currentPlayer !== playerSymbol}
                          className={`w-12 h-12 rounded-full border-2 border-blue-700 transition-all hover:scale-110 disabled:hover:scale-100 ${
                            cell === 'red' ? 'bg-red-500' : ''
                          } ${cell === 'yellow' ? 'bg-yellow-400' : ''} ${!cell ? 'bg-white' : ''}`}
                        />
                      ))}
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
