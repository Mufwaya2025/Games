import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST() {
  try {
    console.log('🌱 Starting seed...')

    // Create games
    const gamesData = [
      { name: 'Connect 4', slug: 'connect-4', description: 'Drop your discs and connect four in a row!', icon: '⭕', isMultiplayer: true, minPlayers: 2, maxPlayers: 2, category: 'Strategy', isActive: true },
      { name: 'Ludo', slug: 'ludo', description: 'Race your tokens to the finish line!', icon: '🎲', isMultiplayer: true, minPlayers: 2, maxPlayers: 4, category: 'Family', isActive: true },
      { name: 'Snakes & Ladders', slug: 'snakes-and-ladders', description: 'Climb ladders, avoid snakes!', icon: '🐍', isMultiplayer: true, minPlayers: 2, maxPlayers: 4, category: 'Family', isActive: true },
      { name: 'Scrabble', slug: 'scrabble', description: 'Build words and score points!', icon: '📝', isMultiplayer: true, minPlayers: 2, maxPlayers: 4, category: 'Word', isActive: true },
      { name: 'Chess', slug: 'chess', description: 'The ultimate game of strategy!', icon: '♟️', isMultiplayer: true, minPlayers: 2, maxPlayers: 2, category: 'Strategy', isActive: true },
      { name: 'Draughts/Checkers', slug: 'draughts-checkers', description: 'Capture and crown your pieces!', icon: '⬛', isMultiplayer: true, minPlayers: 2, maxPlayers: 2, category: 'Strategy', isActive: true },
      { name: 'Sudoku', slug: 'sudoku', description: 'Fill the grid with numbers!', icon: '🔢', isMultiplayer: false, minPlayers: 1, maxPlayers: 1, category: 'Puzzle', isActive: true },
      { name: 'Tic Tac Toe', slug: 'tic-tac-toe', description: 'Classic X\'s and O\'s!', icon: '❌', isMultiplayer: true, minPlayers: 2, maxPlayers: 2, category: 'Casual', isActive: true },
      { name: 'Dominoes', slug: 'dominoes', description: 'Match the numbers!', icon: '🎴', isMultiplayer: true, minPlayers: 2, maxPlayers: 4, category: 'Strategy', isActive: true }
    ]

    console.log('📦 Creating games...')
    const createdGames = []
    for (const game of gamesData) {
      const existing = await db.game.findUnique({ where: { slug: game.slug } })
      if (!existing) {
        const created = await db.game.create({ data: game })
        createdGames.push(created)
      } else {
        createdGames.push(existing)
      }
    }
    console.log(`✅ Created ${createdGames.length} games`)

    // Create subscription plans
    const plansData = [
      { name: 'Basic', description: 'Perfect for casual players', priceMonthly: 0, priceYearly: 0, currency: 'ZMW', features: '[]', tournamentEntries: 0, discount: 0, isActive: true },
      { name: 'Premium', description: 'Great for serious players', priceMonthly: 50, priceYearly: 500, currency: 'ZMW', features: '[]', tournamentEntries: 5, discount: 0.1, isActive: true },
      { name: 'Pro', description: 'For competitive players', priceMonthly: 150, priceYearly: 1500, currency: 'ZMW', features: '[]', tournamentEntries: -1, discount: 0.2, isActive: true }
    ]

    console.log('💳 Creating subscription plans...')
    for (const plan of plansData) {
      const existing = await db.subscriptionPlan.findFirst({ where: { name: plan.name } })
      if (!existing) {
        await db.subscriptionPlan.create({ data: plan })
      }
    }
    console.log('✅ Created 3 subscription plans')

    // Create sample tournaments
    const connect4 = createdGames.find((g: any) => g.slug === 'connect-4')
    const chess = createdGames.find((g: any) => g.slug === 'chess')
    const ludo = createdGames.find((g: any) => g.slug === 'ludo')

    if (connect4 && chess && ludo) {
      console.log('🏆 Creating tournaments...')

      const tournamentsData = [
        { gameId: connect4.id, name: 'Daily Quickfire - Connect 4', description: 'Fast-paced knockout tournament', type: 'knockout', format: '1v1', entryFee: 5, prizePool: 40, prizeDistribution: '{"1": 40}', platformFee: 0.1, minParticipants: 4, maxParticipants: 8, currentParticipants: 0, status: 'upcoming', startTime: new Date(Date.now() + 2 * 60 * 60 * 1000), endTime: new Date(Date.now() + 4 * 60 * 60 * 1000), registrationDeadline: new Date(Date.now() + 1.5 * 60 * 60 * 1000), skillLevel: 'all', isPremium: false, rules: 'Standard rules apply' },
        { gameId: chess.id, name: 'Weekly Championship - Chess', description: 'Swiss-system tournament', type: 'swiss', format: '1v1', entryFee: 20, prizePool: 500, prizeDistribution: '{"1": 250, "2": 150, "3": 100}', platformFee: 0.1, minParticipants: 8, maxParticipants: 16, currentParticipants: 0, status: 'upcoming', startTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), endTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), registrationDeadline: new Date(Date.now() + 2.5 * 24 * 60 * 60 * 1000), skillLevel: 'intermediate', isPremium: false, rules: 'Standard chess rules' },
        { gameId: ludo.id, name: 'Premium Weekend Special - Ludo', description: 'Exclusive tournament', type: 'round_robin', format: 'group_stage', entryFee: 50, prizePool: 2000, prizeDistribution: '{"1": 1000, "2": 600, "3": 400}', platformFee: 0.1, minParticipants: 4, maxParticipants: 4, currentParticipants: 0, status: 'upcoming', startTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), registrationDeadline: new Date(Date.now() + 4.5 * 24 * 60 * 60 * 1000), skillLevel: 'all', isPremium: true, rules: 'Standard Ludo rules' }
      ]

      for (const tournament of tournamentsData) {
        const existing = await db.tournament.findFirst({ where: { name: tournament.name as string } })
        if (!existing) {
          await db.tournament.create({ data: tournament })
        }
      }
      console.log('✅ Created 3 tournaments')
    }

    console.log('✨ Seed completed successfully!')

    return NextResponse.json({ message: 'Seed completed successfully', games: createdGames.length, plans: 3, tournaments: 3 }, { status: 200 })
  } catch (error: any) {
    console.error('❌ Seed failed:', error)
    return NextResponse.json({ error: 'Seed failed', details: String(error) }, { status: 500 })
  }
}
