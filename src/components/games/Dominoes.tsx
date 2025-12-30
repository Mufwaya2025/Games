'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, RotateCcw, Users } from 'lucide-react'
import { io, Socket } from 'socket.io-client'

interface Domino {
  left: number
  right: number
  id: string
}

interface DominoesProps {
  roomId?: string
  onGameOver?: (winner: string | null) => void
  onMove?: (move: any) => void
}

export default function Dominoes({ roomId: propRoomId, onGameOver, onMove }: DominoesProps) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [hand, setHand] = useState<Domino[]>([])
  const [board, setBoard] = useState<Domino[]>([])
  const [currentPlayer, setCurrentPlayer] = useState<number>(0)
  const [winner, setWinner] = useState<number | null>(null)
  const [playerIndex, setPlayerIndex] = useState<number>(0)
  const [selectedDomino, setSelectedDomino] = useState<number | null>(null)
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
      setPlayerIndex(data.players.findIndex((p: any) => p.id === socketInstance.id))
    })

    socketInstance.on('game:started', () => {
      startNewGame()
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

  const generateDominoes = (): Domino[] => {
    const dominoes: Domino[] = []
    for (let i = 0; i <= 6; i++) {
      for (let j = i; j <= 6; j++) {
        dominoes.push({
          left: i,
          right: j,
          id: `${i}-${j}`
        })
      }
    }
    return dominoes
  }

  const shuffle = <T,>(array: T[]): T[] => {
    const newArray = [...array]
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[newArray[i], newArray[j]] = [newArray[j], newArray[i]]
    }
    return newArray
  }

  const startNewGame = () => {
    const allDominoes = shuffle(generateDominoes())

    // Deal 7 dominoes to each of 2-4 players
    const numPlayers = 2
    const hands: Domino[][] = []
    for (let i = 0; i < numPlayers; i++) {
      hands.push(allDominoes.slice(i * 7, (i + 1) * 7))
    }

    setHand(hands[playerIndex])
    setBoard([])
    setCurrentPlayer(0)
    setWinner(null)
    setSelectedDomino(null)
  }

  const handleDominoClick = (index: number, side: 'left' | 'right' | 'both') => {
    if (winner !== null || currentPlayer !== playerIndex || !socket || !roomId) return

    const domino = hand[index]
    if (!domino) return

    let validMove = false
    let newBoard = [...board]
    let playedDomino: Domino

    if (board.length === 0) {
      // First domino
      playedDomino = { ...domino }
      newBoard = [playedDomino]
      validMove = true
    } else {
      const boardLeft = board[0]
      const boardRight = board[board.length - 1]

      // Check if can play on left
      if (side === 'left' || side === 'both') {
        if (domino.right === boardLeft.left) {
          playedDomino = { ...domino }
          newBoard.unshift(playedDomino)
          validMove = true
        } else if (domino.left === boardLeft.left) {
          playedDomino = { left: domino.right, right: domino.left, id: domino.id }
          newBoard.unshift(playedDomino)
          validMove = true
        }
      }

      // Check if can play on right
      if (!validMove && (side === 'right' || side === 'both')) {
        if (domino.left === boardRight.right) {
          playedDomino = { ...domino }
          newBoard.push(playedDomino)
          validMove = true
        } else if (domino.right === boardRight.right) {
          playedDomino = { left: domino.right, right: domino.left, id: domino.id }
          newBoard.push(playedDomino)
          validMove = true
        }
      }
    }

    if (validMove) {
      const newHand = hand.filter((_, i) => i !== index)
      setHand(newHand)
      setBoard(newBoard)
      setSelectedDomino(null)

      socket.emit('game:move', {
        domino: playedDomino,
        side,
        hand: newHand.length
      })

      if (onMove) {
        onMove({ domino: playedDomino, side })
      }

      // Check for win (empty hand)
      if (newHand.length === 0) {
        setWinner(playerIndex)
        if (onGameOver) {
          onGameOver(playerIndex)
        }
      }
    }
  }

  const handleDraw = () => {
    // In a real game, players can draw from boneyard
    // For simplicity, we'll skip this in the basic version
    console.log('Draw from boneyard')
  }

  const handleReset = () => {
    setHand([])
    setBoard([])
    setCurrentPlayer(0)
    setWinner(null)
    setSelectedDomino(null)
    startNewGame()
  }

  const handleCreateRoom = () => {
    if (socket) {
      socket.emit('room:create', { gameType: 'dominoes', roomName: 'Dominoes', maxPlayers: 4 })
    }
  }

  const canPlayDomino = (domino: Domino): { left: boolean; right: boolean; any: boolean } => {
    if (board.length === 0) {
      return { left: true, right: true, any: true }
    }

    const boardLeft = board[0].left
    const boardRight = board[board.length - 1].right

    return {
      left: domino.right === boardLeft || domino.left === boardLeft,
      right: domino.left === boardRight || domino.right === boardRight,
      any: domino.right === boardLeft || domino.left === boardLeft ||
            domino.left === boardRight || domino.right === boardRight
    }
  }

  const renderDomino = (domino: Domino, isPlayable = true, onClick?: (side: 'left' | 'right') => void) => {
    const { left, right } = domino

    return (
      <div
        className={`
          flex flex-col bg-white border-2 border-gray-800 rounded-lg shadow-md cursor-pointer
          transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100
          ${!isPlayable ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <div className={`flex-1 flex items-center justify-center border-b-2 border-gray-800 p-2 ${isPlayable ? 'hover:bg-gray-100' : ''}`}
          onClick={() => onClick && isPlayable && onClick('left')}>
          <span className="text-2xl font-bold">{left}</span>
        </div>
        <div className={`flex-1 flex items-center justify-center p-2 ${isPlayable ? 'hover:bg-gray-100' : ''}`}
          onClick={() => onClick && isPlayable && onClick('right')}>
          <span className="text-2xl font-bold">{right}</span>
        </div>
      </div>
    )
  }

  const renderBoardDomino = (domino: Domino, isFirst: boolean, isLast: boolean) => {
    const { left, right } = domino

    return (
      <div className="flex flex-col bg-white border-2 border-gray-800 rounded shadow-sm">
        <div className="flex-1 flex items-center justify-center border-b-2 border-gray-800 p-1">
          <span className="text-xl font-bold">{left}</span>
        </div>
        <div className="flex-1 flex items-center justify-center p-1">
          <span className="text-xl font-bold">{right}</span>
        </div>
      </div>
    )
  }

  const getStatusMessage = () => {
    if (winner !== null) {
      return winner === playerIndex ? 'You win! 🎉' : `Player ${winner + 1} wins! 🎉`
    }
    return currentPlayer === playerIndex ? 'Your turn' : `Player ${currentPlayer + 1}'s turn`
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">Dominoes</CardTitle>
              <CardDescription>Match dominoes and empty your hand to win!</CardDescription>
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

              <div className="space-y-6">
                {/* Game Board */}
                <div className="bg-green-700 p-4 rounded-lg overflow-x-auto">
                  <div className="flex gap-2 min-w-max items-center">
                    {board.map((domino, index) => (
                      <div key={domino.id} className="flex">
                        {renderBoardDomino(domino, index === 0, index === board.length - 1)}
                      </div>
                    ))}
                    {board.length === 0 && (
                      <p className="text-white text-center w-full py-8">
                        Play a domino to start the game
                      </p>
                    )}
                  </div>
                </div>

                {/* Player's Hand */}
                <div>
                  <div className="text-sm text-muted-foreground mb-2">
                    Your hand ({hand.length} dominoes)
                  </div>
                  <div className="flex flex-wrap gap-3 justify-center">
                    {hand.map((domino, index) => {
                      const canPlay = canPlayDomino(domino)
                      const isPlayable = winner === null && currentPlayer === playerIndex && canPlay.any

                      return (
                        <div key={domino.id} className="relative">
                          {isPlayable && canPlay.left && canPlay.right && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full" />
                          )}
                          {renderDomino(domino, isPlayable, (side) => handleDominoClick(index, side))}
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="flex justify-center gap-4">
                  <Button onClick={handleDraw} variant="outline" size="lg">
                    Draw
                  </Button>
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
