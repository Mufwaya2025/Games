'use client'

import { useState } from 'react'
import TicTacToe from '@/components/games/TicTacToe'
import Connect4 from '@/components/games/Connect4'
import SnakesAndLadders from '@/components/games/SnakesAndLadders'
import Draughts from '@/components/games/Draughts'
import Dominoes from '@/components/games/Dominoes'
import Sudoku from '@/components/games/Sudoku'
import Ludo from '@/components/games/Ludo'
import Chess from '@/components/games/Chess'
import Scrabble from '@/components/games/Scrabble'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'

const games = [
  {
    id: 'tic-tac-toe',
    name: 'Tic Tac Toe',
    component: TicTacToe,
    description: 'Classic X\'s and O\'s game!',
    multiplayer: true,
    difficulty: 'Easy'
  },
  {
    id: 'connect-4',
    name: 'Connect 4',
    component: Connect4,
    description: 'Connect four in a row to win!',
    multiplayer: true,
    difficulty: 'Easy'
  },
  {
    id: 'snakes-and-ladders',
    name: 'Snakes & Ladders',
    component: SnakesAndLadders,
    description: 'Climb ladders, avoid snakes!',
    multiplayer: true,
    difficulty: 'Easy'
  },
  {
    id: 'draughts-checkers',
    name: 'Draughts/Checkers',
    component: Draughts,
    description: 'Classic checkers game!',
    multiplayer: true,
    difficulty: 'Medium'
  },
  {
    id: 'dominoes',
    name: 'Dominoes',
    component: Dominoes,
    description: 'Match the dominoes!',
    multiplayer: true,
    difficulty: 'Medium'
  },
  {
    id: 'sudoku',
    name: 'Sudoku',
    component: Sudoku,
    description: 'Logic puzzle game!',
    multiplayer: false,
    difficulty: 'Hard'
  },
  {
    id: 'ludo',
    name: 'Ludo',
    component: Ludo,
    description: 'Race to the finish!',
    multiplayer: true,
    difficulty: 'Medium'
  },
  {
    id: 'chess',
    name: 'Chess',
    component: Chess,
    description: 'Ultimate strategy game!',
    multiplayer: true,
    difficulty: 'Hard'
  },
  {
    id: 'scrabble',
    name: 'Scrabble',
    component: Scrabble,
    description: 'Word building game!',
    multiplayer: true,
    difficulty: 'Hard'
  }
]

export default function GamesPage() {
  const [selectedGame, setSelectedGame] = useState<string | null>(null)

  const GameComponent = selectedGame
    ? games.find(g => g.id === selectedGame)?.component
    : null

  if (selectedGame && GameComponent) {
    const game = games.find(g => g.id === selectedGame)!

    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4">
        <div className="max-w-6xl mx-auto">
          <Button
            onClick={() => setSelectedGame(null)}
            variant="outline"
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Games
          </Button>
          <GameComponent />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Play Games</h1>
          <p className="text-xl text-muted-foreground">
            Choose a game and start playing! Challenge friends or compete in tournaments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game) => (
            <Card
              key={game.id}
              className="hover:shadow-lg transition-all cursor-pointer group"
              onClick={() => setSelectedGame(game.id)}
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {game.name}
                  <div className="flex gap-2">
                    {game.multiplayer && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        Multiplayer
                      </span>
                    )}
                  </div>
                </CardTitle>
                <CardDescription className="text-base">
                  {game.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Difficulty: {game.difficulty}
                  </span>
                  <Button size="sm" className="group-hover:scale-105 transition-transform">
                    Play Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
