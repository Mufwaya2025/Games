'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, RotateCcw, Users } from 'lucide-react'
import { io, Socket } from 'socket.io-client'

type Player = 'X' | 'O' | null
type Board = Player[]

interface TicTacToeProps {
  roomId?: string
  onGameOver?: (winner: string | null) => void
  onMove?: (move: any) => void
}

export default function TicTacToe({ roomId: propRoomId, onGameOver, onMove }: TicTacToeProps) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [board, setBoard] = useState<Board>(Array(9).fill(null))
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X')
  const [winner, setWinner] = useState<Player | 'draw' | null>(null)
  const [playerSymbol, setPlayerSymbol] = useState<Player>('X')
  const [isConnected, setIsConnected] = useState(false)
  const [roomId, setRoomId] = useState<string | null>(propRoomId || null)
  const [playerId, setPlayerId] = useState<string | null>(null)

  useEffect(() => {
    // Connect to socket server
    const socketInstance = io('/?XTransformPort=3003', {
      transports: ['websocket']
    })

    socketInstance.on('connect', () => {
      console.log('Connected to game socket')
      setIsConnected(true)
      setPlayerId(socketInstance.id)

      // Authenticate as player
      const userId = localStorage.getItem('userId') || 'guest'
      const userName = localStorage.getItem('userName') || 'Guest'
      socketInstance.emit('player:join', { userId, name: userName })
    })

    socketInstance.on('room:joined', (data: any) => {
      setRoomId(data.roomId)
      setBoard(data.gameState.board)
      setCurrentPlayer(data.gameState.currentPlayer)
      setPlayerSymbol(data.players[0]?.id === socketInstance.id ? 'X' : 'O')
    })

    socketInstance.on('room:updated', (data: any) => {
      console.log('Room updated:', data)
    })

    socketInstance.on('game:started', (data: any) => {
      setBoard(data.gameState.board)
      setCurrentPlayer(data.gameState.currentPlayer)
      setWinner(null)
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

  const handleCellClick = useCallback((index: number) => {
    if (!socket || !roomId || board[index] || winner || currentPlayer !== playerSymbol) return

    socket.emit('game:move', { index })
    if (onMove) {
      onMove({ index, player: playerSymbol })
    }
  }, [socket, roomId, board, winner, currentPlayer, playerSymbol, onMove])

  const handleReset = () => {
    setBoard(Array(9).fill(null))
    setCurrentPlayer('X')
    setWinner(null)
  }

  const handleCreateRoom = () => {
    if (socket) {
      socket.emit('room:create', { gameType: 'tic-tac-toe', roomName: 'Tic Tac Toe Game', maxPlayers: 2 })
    }
  }

  const renderCell = (index: number) => (
    <Button
      key={index}
      variant={board[index] ? 'default' : 'outline'}
      className={`h-24 w-24 text-4xl font-bold transition-all hover:scale-105 ${
        board[index] === 'X' ? 'bg-blue-500 hover:bg-blue-600' : ''
      } ${board[index] === 'O' ? 'bg-red-500 hover:bg-red-600' : ''}`}
      onClick={() => handleCellClick(index)}
      disabled={!!board[index] || !!winner || currentPlayer !== playerSymbol}
    >
      {board[index]}
    </Button>
  )

  const getStatusMessage = () => {
    if (winner) {
      return winner === 'draw' ? "It's a draw!" : `Player ${winner} wins! 🎉`
    }
    return `Current turn: ${currentPlayer === playerSymbol ? 'Your' : `Player ${currentPlayer}'s`}`
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">Tic Tac Toe</CardTitle>
              <CardDescription>Connect three in a row to win!</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant={isConnected ? 'default' : 'destructive'}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </Badge>
              {playerSymbol && (
                <Badge variant="outline">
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
                    {winner === 'draw' ? "It's a Draw!" : `${winner === playerSymbol ? 'You' : `Player ${winner}`} Win!`}
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center">
                <div className="grid grid-cols-3 gap-2">
                  {board.map((_, index) => renderCell(index))}
                </div>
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
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
