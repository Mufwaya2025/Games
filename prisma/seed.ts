import { db } from '@/lib/db'

async function seed() {
  console.log('🌱 Starting seed...')

  // Create games
  const games = [
    {
      name: 'Connect 4',
      slug: 'connect-4',
      description: 'Drop your discs and connect four in a row! Classic strategy game for all ages.',
      icon: '⭕',
      isMultiplayer: true,
      minPlayers: 2,
      maxPlayers: 2,
      category: 'Strategy',
      isActive: true
    },
    {
      name: 'Ludo',
      slug: 'ludo',
      description: 'Race your tokens to finish line! A game of luck and strategy loved worldwide.',
      icon: '🎲',
      isMultiplayer: true,
      minPlayers: 2,
      maxPlayers: 4,
      category: 'Family',
      isActive: true
    },
    {
      name: 'Snakes & Ladders',
      slug: 'snakes-and-ladders',
      description: 'Climb ladders, avoid snakes! Classic board game with exciting twists.',
      icon: '🐍',
      isMultiplayer: true,
      minPlayers: 2,
      maxPlayers: 4,
      category: 'Family',
      isActive: true
    },
    {
      name: 'Scrabble',
      slug: 'scrabble',
      description: 'Build words and score points! Test your vocabulary and word-building skills.',
      icon: '📝',
      isMultiplayer: true,
      minPlayers: 2,
      maxPlayers: 4,
      category: 'Word',
      isActive: true
    },
    {
      name: 'Chess',
      slug: 'chess',
      description: 'The ultimate game of strategy! Outsmart your opponent and claim victory.',
      icon: '♟️',
      isMultiplayer: true,
      minPlayers: 2,
      maxPlayers: 2,
      category: 'Strategy',
      isActive: true
    },
    {
      name: 'Draughts/Checkers',
      slug: 'draughts-checkers',
      description: 'Capture and crown your pieces! Simple rules, deep strategy.',
      icon: '⬛',
      isMultiplayer: true,
      minPlayers: 2,
      maxPlayers: 2,
      category: 'Strategy',
      isActive: true
    },
    {
      name: 'Sudoku',
      slug: 'sudoku',
      description: 'Fill the grid with numbers! Train your brain with logic puzzles.',
      icon: '🔢',
      isMultiplayer: false,
      minPlayers: 1,
      maxPlayers: 1,
      category: 'Puzzle',
      isActive: true
    },
    {
      name: 'Tic Tac Toe',
      slug: 'tic-tac-toe',
      description: 'Classic X\'s and O\'s! Quick matches with simple strategy.',
      icon: '❌',
      isMultiplayer: true,
      minPlayers: 2,
      maxPlayers: 2,
      category: 'Casual',
      isActive: true
    },
    {
      name: 'Dominoes',
      slug: 'dominoes',
      description: 'Match the numbers! Classic tile game with endless possibilities.',
      icon: '🎴',
      isMultiplayer: true,
      minPlayers: 2,
      maxPlayers: 4,
      category: 'Strategy',
      isActive: true
    }
  ]

  console.log('📦 Creating games...')
  for (const game of games) {
    await db.game.upsert({
      where: { slug: game.slug },
      update: {},
      create: game
    })
  }
  console.log(`✅ Created ${games.length} games`)

  // Create subscription plans
  const subscriptionPlans = [
    {
      name: 'Basic',
      description: 'Perfect for casual players who want to enjoy free games and tournaments',
      priceMonthly: 0,
      priceYearly: 0,
      currency: 'ZMW',
      features: JSON.stringify([
        'Access to all games',
        'Practice mode',
        'Free tournaments',
        'Basic statistics',
        'Community support'
      ]),
      tournamentEntries: 0,
      discount: 0,
      isActive: true
    },
    {
      name: 'Premium',
      description: 'Great for serious players who want competitive advantages',
      priceMonthly: 50,
      priceYearly: 500,
      currency: 'ZMW',
      features: JSON.stringify([
        'All Basic features',
        '5 free tournament entries/month',
        '10% entry fee discount',
        'Advanced analytics',
        'Priority support',
        'Exclusive tournaments',
        'Ad-free experience'
      ]),
      tournamentEntries: 5,
      discount: 0.1,
      isActive: true
    },
    {
      name: 'Pro',
      description: 'For competitive players who want maximum benefits',
      priceMonthly: 150,
      priceYearly: 1500,
      currency: 'ZMW',
      features: JSON.stringify([
        'All Premium features',
        'Unlimited tournament entries',
        '20% entry fee discount',
        'Personalized coaching tips',
        'VIP tournaments access',
        'Dedicated account manager',
        'Priority in matchmaking',
        'Custom avatars'
      ]),
      tournamentEntries: -1, // Unlimited
      discount: 0.2,
      isActive: true
    }
  ]

  console.log('💳 Creating subscription plans...')
  for (const plan of subscriptionPlans) {
    const existing = await db.subscriptionPlan.findFirst({
      where: { name: plan.name }
    })

    if (!existing) {
      await db.subscriptionPlan.create({ data: plan })
    }
  }
  console.log(`✅ Created ${subscriptionPlans.length} subscription plans`)

  // Create sample tournaments
  const connect4 = await db.game.findUnique({ where: { slug: 'connect-4' } })
  const chess = await db.game.findUnique({ where: { slug: 'chess' } })
  const ludo = await db.game.findUnique({ where: { slug: 'ludo' } })

  if (connect4 && chess && ludo) {
    console.log('🏆 Creating sample tournaments...')

    const tournaments = [
      {
        gameId: connect4.id,
        name: 'Daily Quickfire - Connect 4',
        description: 'Fast-paced 1v1 knockout tournament. Winner takes all!',
        type: 'knockout',
        format: '1v1',
        entryFee: 5,
        prizePool: 40,
        prizeDistribution: JSON.stringify({ '1': 40 }),
        platformFee: 0.1,
        minParticipants: 4,
        maxParticipants: 8,
        currentParticipants: 0,
        status: 'upcoming',
        startTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
        endTime: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
        registrationDeadline: new Date(Date.now() + 1.5 * 60 * 60 * 1000), // 1.5 hours from now
        skillLevel: 'all',
        isPremium: false,
        rules: 'Standard Connect 4 rules apply. Each match is best of 3 games.'
      },
      {
        gameId: chess.id,
        name: 'Weekly Championship - Chess',
        description: 'Swiss-system tournament with multiple rounds. Test your strategic skills!',
        type: 'swiss',
        format: '1v1',
        entryFee: 20,
        prizePool: 500,
        prizeDistribution: JSON.stringify({ '1': 250, '2': 150, '3': 100 }),
        platformFee: 0.1,
        minParticipants: 8,
        maxParticipants: 16,
        currentParticipants: 0,
        status: 'upcoming',
        startTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        endTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
        registrationDeadline: new Date(Date.now() + 2.5 * 24 * 60 * 60 * 1000), // 2.5 days from now
        skillLevel: 'intermediate',
        isPremium: false,
        rules: 'Standard FIDE chess rules apply. Each player has 15 minutes for the entire game.'
      },
      {
        gameId: ludo.id,
        name: 'Premium Weekend Special - Ludo',
        description: 'Exclusive high-stakes tournament for Premium members only!',
        type: 'round_robin',
        format: 'group_stage',
        entryFee: 50,
        prizePool: 2000,
        prizeDistribution: JSON.stringify({ '1': 1000, '2': 600, '3': 400 }),
        platformFee: 0.1,
        minParticipants: 4,
        maxParticipants: 4,
        currentParticipants: 0,
        status: 'upcoming',
        startTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        registrationDeadline: new Date(Date.now() + 4.5 * 24 * 60 * 60 * 1000), // 4.5 days from now
        skillLevel: 'all',
        isPremium: true,
        rules: 'Standard Ludo rules apply. Each match is played until one player wins all tokens home.'
      }
    ]

    for (const tournament of tournaments) {
      const existing = await db.tournament.findFirst({
        where: { name: tournament.name as string }
      })

      if (!existing) {
        await db.tournament.create({ data: tournament })
      }
    }
    console.log(`✅ Created ${tournaments.length} sample tournaments`)
  }

  console.log('✨ Seed completed successfully!')
}

seed()
  .catch((error) => {
    console.error('❌ Seed failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
