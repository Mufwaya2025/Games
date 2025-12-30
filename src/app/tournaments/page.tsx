'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Trophy, Users, Clock, Coins, Filter, ArrowLeft, Gamepad2 } from 'lucide-react'

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({
    game: '',
    status: 'upcoming',
    skillLevel: ''
  })

  useEffect(() => {
    loadTournaments()
  }, [filter.status])

  const loadTournaments = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        status: filter.status,
        ...(filter.game && { gameId: filter.game }),
        ...(filter.skillLevel && { skillLevel: filter.skillLevel })
      })

      const response = await fetch(`/api/tournaments?${params}`)
      const data = await response.json()

      if (response.ok) {
        setTournaments(data.tournaments || [])
      }
    } catch (err) {
      console.error('Failed to load tournaments:', err)
    } finally {
      setLoading(false)
    }
  }

  const joinTournament = async (tournamentId: string) => {
    try {
      const response = await fetch(`/api/tournaments/${tournamentId}/join`, {
        method: 'POST'
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.error || 'Failed to join tournament')
        return
      }

      if (data.paymentRequired) {
        alert(`Please pay K${data.paymentRequired.amount} to complete registration`)
      } else {
        alert('Successfully joined tournament!')
        loadTournaments()
      }
    } catch (err) {
      console.error('Failed to join tournament:', err)
      alert('An error occurred. Please try again.')
    }
  }

  const handleFilterChange = (key: string, value: string) => {
    setFilter({ ...filter, [key]: value })
  }

  const getGameIcon = (gameName: string) => {
    const icons: Record<string, string> = {
      'Connect 4': '⭕',
      'Ludo': '🎲',
      'Snakes & Ladders': '🐍',
      'Scrabble': '📝',
      'Chess': '♟️',
      'Draughts/Checkers': '⬛',
      'Sudoku': '🔢',
      'Tic Tac Toe': '❌',
      'Dominoes': '🎴'
    }
    return icons[gameName] || '🎮'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-2xl font-bold">
              GameZone
            </Link>
            <Badge variant="outline">Tournaments</Badge>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">Dashboard</Button>
            </Link>
            <Link href="/games">
              <Button variant="ghost" size="sm">
                <Gamepad2 className="w-4 h-4 mr-2" />
                Play Games
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-primary mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
          <h1 className="text-4xl font-bold mb-2">Tournaments</h1>
          <p className="text-muted-foreground">
            Compete in exciting tournaments and win real cash prizes!
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4 items-end">
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by game..."
                  value={filter.game}
                  onChange={(e) => handleFilterChange('game', e.target.value)}
                />
              </div>

              <select
                value={filter.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="h-10 px-3 py-2 rounded-md border border-input bg-background"
              >
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
              </select>

              <select
                value={filter.skillLevel}
                onChange={(e) => handleFilterChange('skillLevel', e.target.value)}
                className="h-10 px-3 py-2 rounded-md border border-input bg-background"
              >
                <option value="">All Skill Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>

              <Button onClick={loadTournaments}>Apply Filters</Button>
            </div>
          </CardContent>
        </Card>

        {/* Tournaments Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading tournaments...</p>
          </div>
        ) : tournaments.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Trophy className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No tournaments found</h3>
              <p className="text-muted-foreground mb-4">
                Try adjusting your filters or check back later
              </p>
              <Link href="/games">
                <Button>Play Games Instead</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tournaments.map((tournament) => (
              <Card
                key={tournament.id}
                className={`hover:shadow-lg transition-all ${
                  tournament.isPremium ? 'border-primary' : ''
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {tournament.isPremium && (
                        <Badge className="mb-2 bg-primary">Premium</Badge>
                      )}
                      <CardTitle className="text-xl mb-1">
                        {tournament.name}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        <span className="text-2xl">
                          {getGameIcon(tournament.game?.name)}
                        </span>
                        {tournament.game?.name}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Coins className="w-4 h-4 text-muted-foreground" />
                      <span>Entry: K{tournament.entryFee}</span>
                    </div>
                    <div className="flex items-center gap-2 text-green-600 font-semibold">
                      <Trophy className="w-4 h-4" />
                      <span>Prize: K{tournament.prizePool}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span>
                        {tournament.currentParticipants}/{tournament.maxParticipants || '∞'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span>
                        {new Date(tournament.startTime).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="text-sm text-muted-foreground">
                    <span className="inline-block px-2 py-1 bg-muted rounded">
                      {tournament.type}
                    </span>
                    <span className="inline-block px-2 py-1 bg-muted rounded ml-2">
                      {tournament.format}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <Button
                      className="w-full"
                      onClick={() => joinTournament(tournament.id)}
                      disabled={tournament.status !== 'upcoming'}
                    >
                      {tournament.status === 'upcoming' ? 'Join Tournament' : 'Not Available'}
                    </Button>
                    <Link href={`/games?game=${tournament.game?.slug}`}>
                      <Button variant="outline" className="w-full" size="sm">
                        Practice Game
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
