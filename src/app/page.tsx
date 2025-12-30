'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Trophy, Users, Coins, Zap, Shield, Clock, Star, Gamepad2 } from 'lucide-react'

const games = [
  {
    name: 'Connect 4',
    description: 'Drop your discs and connect four in a row! Classic strategy game for all ages.',
    icon: '⭕',
    category: 'Strategy',
    players: '2',
    duration: '5-15 min',
    difficulty: 'Easy'
  },
  {
    name: 'Ludo',
    description: 'Race your tokens to the finish line! A game of luck and strategy loved worldwide.',
    icon: '🎲',
    category: 'Family',
    players: '2-4',
    duration: '15-30 min',
    difficulty: 'Easy'
  },
  {
    name: 'Snakes & Ladders',
    description: 'Climb ladders, avoid snakes! Classic board game with exciting twists.',
    icon: '🐍',
    category: 'Family',
    players: '2-4',
    duration: '10-20 min',
    difficulty: 'Easy'
  },
  {
    name: 'Scrabble',
    description: 'Build words and score points! Test your vocabulary and word-building skills.',
    icon: '📝',
    category: 'Word',
    players: '2-4',
    duration: '30-60 min',
    difficulty: 'Medium'
  },
  {
    name: 'Chess',
    description: 'The ultimate game of strategy! Outsmart your opponent and claim victory.',
    icon: '♟️',
    category: 'Strategy',
    players: '2',
    duration: '10-60 min',
    difficulty: 'Hard'
  },
  {
    name: 'Draughts/Checkers',
    description: 'Capture and crown your pieces! Simple rules, deep strategy.',
    icon: '⬛',
    category: 'Strategy',
    players: '2',
    duration: '10-30 min',
    difficulty: 'Medium'
  },
  {
    name: 'Sudoku',
    description: 'Fill the grid with numbers! Train your brain with logic puzzles.',
    icon: '🔢',
    category: 'Puzzle',
    players: '1',
    duration: '5-30 min',
    difficulty: 'Medium-Hard'
  },
  {
    name: 'Tic Tac Toe',
    description: 'Classic X\'s and O\'s! Quick matches with simple strategy.',
    icon: '⭕',
    category: 'Casual',
    players: '2',
    duration: '1-5 min',
    difficulty: 'Easy'
  },
  {
    name: 'Dominoes',
    description: 'Match the numbers! Classic tile game with endless possibilities.',
    icon: '🎴',
    category: 'Strategy',
    players: '2-4',
    duration: '10-20 min',
    difficulty: 'Medium'
  }
]

const features = [
  {
    icon: <Trophy className="w-6 h-6" />,
    title: 'Tournaments',
    description: 'Compete in daily and weekly tournaments with real prize money!'
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: 'Multiplayer',
    description: 'Play against friends or random opponents in real-time'
  },
  {
    icon: <Coins className="w-6 h-6" />,
    title: 'Real Money',
    description: 'Win cash prizes by topping tournament leaderboards'
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Fast Paced',
    description: 'Quick matches perfect for busy schedules'
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Secure',
    description: 'Lenco-protected transactions and fair play guaranteed'
  },
  {
    icon: <Clock className="w-6 h-6" />,
    title: 'Anytime',
    description: '24/7 access to all games and tournaments'
  }
]

const subscriptionPlans = [
  {
    name: 'Basic',
    price: 'Free',
    period: 'forever',
    features: [
      'Access to all games',
      'Practice mode',
      'Free tournaments',
      'Basic statistics',
      'Community support'
    ],
    highlight: false
  },
  {
    name: 'Premium',
    price: 'K50',
    period: 'per month',
    features: [
      'All Basic features',
      '5 free tournament entries/month',
      '10% entry fee discount',
      'Advanced analytics',
      'Priority support',
      'Exclusive tournaments',
      'Ad-free experience'
    ],
    highlight: true
  },
  {
    name: 'Pro',
    price: 'K150',
    period: 'per month',
    features: [
      'All Premium features',
      'Unlimited tournament entries',
      '20% entry fee discount',
      'Personalized coaching tips',
      'VIP tournaments access',
      'Dedicated account manager',
      'Priority in matchmaking',
      'Custom avatars'
    ],
    highlight: false
  }
]

const tournamentTypes = [
  {
    name: 'Daily Quickfire',
    description: 'Fast-paced 1v1 knockout tournaments',
    entryFee: 'K5',
    prize: 'K40',
    duration: '1-2 hours'
  },
  {
    name: 'Weekly Championship',
    description: 'Swiss-system tournament with multiple rounds',
    entryFee: 'K20',
    prize: 'K500',
    duration: '1 week'
  },
  {
    name: 'Weekend Special',
    description: 'Extended round-robin tournaments',
    entryFee: 'K50',
    prize: 'K2000',
    duration: 'Saturday-Sunday'
  },
  {
    name: 'Premium Only',
    description: 'Exclusive high-stakes tournaments',
    entryFee: 'K100',
    prize: 'K5000',
    duration: '1 week',
    premium: true
  }
]

export default function Home() {
  const [selectedGame, setSelectedGame] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Hero Section */}
      <section className="px-4 py-16 md:py-24 text-center">
        <div className="max-w-4xl mx-auto">
          <Badge className="mb-4 text-sm">
            <Star className="w-3 h-3 mr-1" />
            New! Join now and get K50 bonus
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Play Games. Win Money.
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Your favorite family games with real cash prizes! Compete in tournaments, challenge friends, and become a champion.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-lg px-8">
              Get Started Free
            </Button>
            <Link href="/games">
              <Button size="lg" variant="outline" className="text-lg px-8">
                <Gamepad2 className="w-5 h-5 mr-2" />
                Play Games
              </Button>
            </Link>
            <Link href="/tournaments">
              <Button size="lg" variant="outline" className="text-lg px-8">
                View Tournaments
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Games Section */}
      <section className="px-4 py-16">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Our Games</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {games.map((game) => (
              <Card
                key={game.name}
                className="hover:shadow-lg transition-all cursor-pointer group"
                onClick={() => setSelectedGame(game.name)}
              >
                <CardHeader>
                  <div className="text-5xl mb-4">{game.icon}</div>
                  <CardTitle className="flex items-center justify-between">
                    {game.name}
                    <Badge variant="secondary" className="text-xs">
                      {game.category}
                    </Badge>
                  </CardTitle>
                  <CardDescription className="text-base">
                    {game.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                    <span className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      {game.players}
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {game.duration}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {game.difficulty}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-16 bg-muted/50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Us?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index}>
                <CardContent className="pt-6">
                  <div className="flex items-start space-x-4">
                    <div className="p-3 rounded-lg bg-primary/10 text-primary">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold mb-2">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Tournaments Section */}
      <section className="px-4 py-16">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Tournaments</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Compete for real cash prizes in our exciting tournaments!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tournamentTypes.map((tournament, index) => (
              <Card key={index} className={tournament.premium ? 'border-primary' : ''}>
                <CardHeader>
                  {tournament.premium && (
                    <Badge className="w-fit mb-2 bg-primary">Premium</Badge>
                  )}
                  <CardTitle className="text-xl">{tournament.name}</CardTitle>
                  <CardDescription>{tournament.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Entry Fee</span>
                    <span className="font-semibold text-lg">{tournament.entryFee}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Prize Pool</span>
                    <span className="font-semibold text-lg text-green-600">{tournament.prize}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Duration</span>
                    <span className="text-sm">{tournament.duration}</span>
                  </div>
                  <Button className="w-full mt-4" variant={tournament.premium ? 'default' : 'outline'}>
                    Join Tournament
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Subscription Section */}
      <section className="px-4 py-16 bg-muted/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Subscription Plans</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Unlock exclusive features and maximize your winning potential!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {subscriptionPlans.map((plan, index) => (
              <Card
                key={index}
                className={`relative ${
                  plan.highlight
                    ? 'border-primary shadow-xl scale-105'
                    : ''
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary">Most Popular</Badge>
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    {plan.period !== 'forever' && (
                      <span className="text-muted-foreground ml-2">
                        {plan.period}
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                          <div className="w-3 h-0.5 bg-green-600 rotate-45" />
                          <div className="w-3 h-0.5 bg-green-600 -rotate-45 absolute" />
                        </div>
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={plan.highlight ? 'default' : 'outline'}
                  >
                    {plan.price === 'Free' ? 'Start Free' : 'Subscribe'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="space-y-8">
            {[
              {
                step: 1,
                title: 'Sign Up & Choose Your Game',
                description: 'Create your free account and select from our collection of 9 family games'
              },
              {
                step: 2,
                title: 'Practice or Join a Tournament',
                description: 'Hone your skills in practice mode or jump straight into cash tournaments'
              },
              {
                step: 3,
                title: 'Pay Entry Fee via Lenco',
                description: 'Secure payment via mobile money. Quick, easy, and secure'
              },
              {
                step: 4,
                title: 'Compete & Win',
                description: 'Play your best, climb the leaderboard, and win real cash prizes!'
              }
            ].map((item) => (
              <div key={item.step} className="flex gap-6 items-start">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center flex-shrink-0 text-white font-bold text-xl">
                  {item.step}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 py-12 bg-muted/50 border-t">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-lg mb-4">GameZone</h3>
              <p className="text-sm text-muted-foreground">
                Play games, win money. The ultimate family gaming platform.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Games</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Chess</li>
                <li>Ludo</li>
                <li>Connect 4</li>
                <li>And more...</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Help Center</li>
                <li>Terms of Service</li>
                <li>Privacy Policy</li>
                <li>Fair Play Policy</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Account</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/login" className="hover:text-primary">Sign In</Link></li>
                <li><Link href="/register" className="hover:text-primary">Create Account</Link></li>
                <li><Link href="/dashboard" className="hover:text-primary">Dashboard</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>&copy; 2025 GameZone. All rights reserved.</p>
            <p className="mt-2">Payments powered by Lenco</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
