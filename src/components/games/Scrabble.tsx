'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Trophy, RotateCcw, Users, X } from 'lucide-react'
import { io, Socket } from 'socket.io-client'

interface Tile {
  letter: string
  points: number
}

interface ScrabbleProps {
  roomId?: string
  onGameOver?: (winner: string | null) => void
  onMove?: (move: any) => void
}

const LETTER_POINTS: Record<string, number> = {
  'A': 1, 'B': 3, 'C': 3, 'D': 2, 'E': 1, 'F': 4, 'G': 2,
  'H': 4, 'I': 1, 'J': 8, 'K': 5, 'L': 1, 'M': 3, 'N': 1,
  'O': 1, 'P': 3, 'Q': 10, 'R': 1, 'S': 1, 'T': 1, 'U': 1,
  'V': 4, 'W': 4, 'X': 8, 'Y': 4, 'Z': 10, '_': 0
}

const LETTER_DISTRIBUTION: Record<string, number> = {
  'A': 9, 'B': 2, 'C': 2, 'D': 4, 'E': 12, 'F': 2, 'G': 3,
  'H': 2, 'I': 9, 'J': 1, 'K': 1, 'L': 4, 'M': 2, 'N': 6,
  'O': 8, 'P': 2, 'Q': 1, 'R': 6, 'S': 4, 'T': 6, 'U': 4,
  'V': 2, 'W': 2, 'X': 1, 'Y': 2, 'Z': 1, '_': 2
}

export default function Scrabble({ roomId: propRoomId, onGameOver, onMove }: ScrabbleProps) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [board, setBoard] = useState<(Tile | null)[][]>(() => createEmptyBoard())
  const [hand, setHand] = useState<Tile[]>([])
  const [currentPlayer, setCurrentPlayer] = useState<number>(0)
  const [scores, setScores] = useState<number[]>([0, 0, 0, 0])
  const [winner, setWinner] = useState<number | null>(null)
  const [playerIndex, setPlayerIndex] = useState<number>(0)
  const [selectedTile, setSelectedTile] = useState<number | null>(null)
  const [placedTiles, setPlacedTiles] = useState<Map<string, Tile>>(new Map())
  const [isConnected, setIsConnected] = useState(false)
  const [roomId, setRoomId] = useState<string | null>(propRoomId || null)
  const [tileBag, setTileBag] = useState<Tile[]>([])
  const [wordBuffer, setWordBuffer] = useState('')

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
        setScores(data.gameState.scores || [0, 0, 0, 0])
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

  const createEmptyBoard = (): (Tile | null)[][] => {
    return Array(15).fill(null).map(() => Array(15).fill(null))
  }

  const createTileBag = (): Tile[] => {
    const tiles: Tile[] = []

    Object.entries(LETTER_DISTRIBUTION).forEach(([letter, count]) => {
      for (let i = 0; i < count; i++) {
        tiles.push({ letter, points: LETTER_POINTS[letter] })
      }
    })

    return shuffleArray(tiles)
  }

  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array]
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[newArray[i], newArray[j]] = [newArray[j], newArray[i]]
    }
    return newArray
  }

  const drawTiles = (count: number, bag: Tile[]): { tiles: Tile[]; newBag: Tile[] } => {
    const tilesToDraw: Tile[] = []
    const newBag = [...bag]

    for (let i = 0; i < count && newBag.length > 0; i++) {
      const randomIndex = Math.floor(Math.random() * newBag.length)
      tilesToDraw.push(newBag[randomIndex])
      newBag.splice(randomIndex, 1)
    }

    return { tiles: tilesToDraw, newBag }
  }

  const startNewGame = () => {
    const bag = createTileBag()
    setTileBag(bag)

    const initialHands: Tile[][] = []

    for (let i = 0; i < 2; i++) {
      const { tiles, newBag } = drawTiles(7, bag)
      initialHands.push(tiles)
      setTileBag(newBag)
    }

    setHand(initialHands[playerIndex])
    setBoard(createEmptyBoard())
    setCurrentPlayer(0)
    setScores([0, 0, 0, 0])
    setWinner(null)
    setSelectedTile(null)
    setPlacedTiles(new Map())
  }

  const handleTileClick = (index: number) => {
    if (winner !== null || currentPlayer !== playerIndex) return

    setSelectedTile(selectedTile === index ? null : index)
  }

  const handleBoardClick = (row: number, col: number) => {
    if (!selectedTile || selectedTile >= hand.length || winner !== null || currentPlayer !== playerIndex) return

    const tile = hand[selectedTile]

    // Place tile on board
    const newBoard = board.map(r => [...r])
    newBoard[row][col] = tile

    const newPlacedTiles = new Map(placedTiles)
    newPlacedTiles.set(`${row}-${col}`, { ...tile, sourceIndex: selectedTile })

    // Remove from hand
    const newHand = hand.filter((_, idx) => idx !== selectedTile)

    setBoard(newBoard)
    setHand(newHand)
    setPlacedTiles(newPlacedTiles)
    setSelectedTile(null)
  }

  const handleSubmitWord = () => {
    if (placedTiles.size === 0 || !socket || !roomId) return

    // Calculate word score (simplified)
    let wordScore = 0
    let word = ''

    placedTiles.forEach((tile) => {
      wordScore += tile.points
      word += tile.letter
    })

    // Double word bonus
    wordScore *= 2

    // Update scores
    const newScores = [...scores]
    newScores[playerIndex] += wordScore

    // Draw new tiles
    const { tiles: newTiles, newBag } = drawTiles(placedTiles.size, tileBag)
    setHand([...hand, ...newTiles])
    setTileBag(newBag)

    setBoard(board.map(r => r.map(cell => cell))) // Freeze placed tiles
    setPlacedTiles(new Map())
    setWordBuffer(word)
    setScores(newScores)

    socket.emit('game:move', {
      word,
      score: wordScore,
      scores: newScores
    })

    if (onMove) {
      onMove({ word, score: wordScore })
    }

    setCurrentPlayer((currentPlayer + 1) % 2)
  }

  const handleClearPlacement = () => {
    // Return placed tiles to hand
    const returnedTiles = Array.from(placedTiles.values())
    const newBoard = board.map((row, rowIndex) =>
      row.map((cell, colIndex) => {
        const key = `${rowIndex}-${colIndex}`
        if (placedTiles.has(key)) {
          return null
        }
        return cell
      })
    )

    setBoard(newBoard)
    setHand([...hand, ...returnedTiles])
    setPlacedTiles(new Map())
    setSelectedTile(null)
  }

  const handleSwapTiles = () => {
    if (hand.length === 0 || tileBag.length === 0) return

    // Swap all tiles in hand
    const { tiles: newTiles, newBag } = drawTiles(hand.length, tileBag)

    // Return old tiles to bag
    newBag.push(...hand)

    setHand(newTiles)
    setTileBag(newBag)

    setCurrentPlayer((currentPlayer + 1) % 2)
  }

  const handleReset = () => {
    startNewGame()
  }

  const handleCreateRoom = () => {
    if (socket) {
      socket.emit('room:create', { gameType: 'scrabble', roomName: 'Scrabble', maxPlayers: 4 })
    }
  }

  const renderBoard = () => {
    return (
      <div className="inline-block border-4 border-amber-800 rounded-lg overflow-hidden shadow-2xl bg-amber-100">
        {board.map((row, rowIndex) => (
          <div key={rowIndex} className="flex">
            {row.map((cell, colIndex) => {
              const isCenter = rowIndex === 7 && colIndex === 7
              const isTripleWord = (rowIndex === 0 || rowIndex === 7 || rowIndex === 14) &&
                                  (colIndex === 0 || colIndex === 7 || colIndex === 14)
              const isDoubleWord = (rowIndex === colIndex || rowIndex + colIndex === 14) &&
                                  !isTripleWord && !isCenter
              const isTripleLetter = (rowIndex === 1 || rowIndex === 5 || rowIndex === 9 || rowIndex === 13) &&
                                    (colIndex === 5 || colIndex === 9) ||
                                    (colIndex === 1 || colIndex === 5 || colIndex === 9 || colIndex === 13) &&
                                    (rowIndex === 5 || rowIndex === 9)
              const isDoubleLetter = (rowIndex === 2 || rowIndex === 6 || rowIndex === 8 || rowIndex === 12) &&
                                    (colIndex === 6 || colIndex === 8) ||
                                    (colIndex === 2 || colIndex === 6 || colIndex === 8 || colIndex === 12) &&
                                    (rowIndex === 6 || rowIndex === 8)

              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => handleBoardClick(rowIndex, colIndex)}
                  disabled={winner !== null || currentPlayer !== playerIndex}
                  className={`
                    w-10 h-10 border border-amber-600 flex items-center justify-center
                    text-xl font-bold transition-all hover:scale-105
                    disabled:hover:scale-100
                    ${cell ? 'bg-white' : ''}
                    ${isCenter ? 'bg-yellow-300' : ''}
                    ${isTripleWord ? 'bg-red-400' : ''}
                    ${isDoubleWord ? 'bg-pink-300' : ''}
                    ${isTripleLetter ? 'bg-blue-300' : ''}
                    ${isDoubleLetter ? 'bg-blue-200' : ''}
                  `}
                >
                  {cell && (
                    <div className="flex flex-col items-center">
                      <span className="text-2xl">{cell.letter}</span>
                      <span className="text-[10px] text-gray-600">{cell.points}</span>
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
    if (winner !== null) {
      return winner === playerIndex ? 'You win! 🎉' : `Player ${winner + 1} wins! 🎉`
    }
    return currentPlayer === playerIndex ? 'Your turn' : `Player ${currentPlayer + 1}'s turn`
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-3xl font-bold">Scrabble</CardTitle>
              <CardDescription>Create words and score points! Use the board bonuses strategically!</CardDescription>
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
                {/* Scores */}
                <div className="flex justify-center gap-6">
                  {[0, 1].map(idx => (
                    <div key={idx} className="flex items-center gap-2">
                      <Badge variant={idx === playerIndex ? 'default' : 'outline'}>
                        Player {idx + 1}: {scores[idx]}
                      </Badge>
                    </div>
                  ))}
                </div>

                {/* Board */}
                <div className="flex justify-center overflow-x-auto">
                  {renderBoard()}
                </div>

                {/* Player's Hand */}
                <div>
                  <div className="text-sm text-muted-foreground mb-2">
                    Your hand ({hand.length} tiles) - {placedTiles.size} tiles placed
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {hand.map((tile, index) => (
                      <button
                        key={index}
                        onClick={() => handleTileClick(index)}
                        disabled={winner !== null || currentPlayer !== playerIndex}
                        className={`
                          w-14 h-14 bg-amber-100 border-2 border-amber-600 rounded-lg flex flex-col items-center justify-center
                          transition-all hover:scale-105 disabled:hover:scale-100
                          ${selectedTile === index ? 'ring-4 ring-blue-500' : ''}
                        `}
                      >
                        <span className="text-2xl font-bold">{tile.letter}</span>
                        <span className="text-sm text-gray-600">{tile.points}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    onClick={handleSubmitWord}
                    disabled={placedTiles.size === 0 || winner !== null || currentPlayer !== playerIndex}
                  >
                    Submit Word ({wordBuffer})
                  </Button>
                  <Button
                    onClick={handleClearPlacement}
                    disabled={placedTiles.size === 0 || winner !== null || currentPlayer !== playerIndex}
                    variant="outline"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Clear
                  </Button>
                  <Button
                    onClick={handleSwapTiles}
                    disabled={hand.length === 0 || winner !== null || currentPlayer !== playerIndex}
                    variant="outline"
                  >
                    Swap Tiles
                  </Button>
                  <Button onClick={handleReset} variant="outline">
                    <RotateCcw className="w-4 h-4 mr-1" />
                    Reset Game
                  </Button>
                  {socket && roomId && (
                    <Button
                      onClick={() => socket.emit('game:start')}
                      disabled={winner !== null}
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
