import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * GET /api/tournaments - List all tournaments with optional filters
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const gameId = searchParams.get('gameId')
    const status = searchParams.get('status')
    const skillLevel = searchParams.get('skillLevel')
    const isPremium = searchParams.get('isPremium')

    const where: any = {}

    if (gameId) {
      where.gameId = gameId
    }

    if (status) {
      where.status = status
    } else {
      // Default to showing upcoming and ongoing tournaments
      where.status = { in: ['upcoming', 'ongoing'] }
    }

    if (skillLevel) {
      where.skillLevel = skillLevel
    }

    if (isPremium) {
      where.isPremium = isPremium === 'true'
    }

    const tournaments = await db.tournament.findMany({
      where,
      include: {
        game: {
          select: {
            id: true,
            name: true,
            slug: true,
            icon: true,
            category: true
          }
        },
        participants: {
          select: {
            id: true,
            userId: true,
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true
              }
            }
          }
        }
      },
      orderBy: { startTime: 'asc' }
    })

    // Add participant count and spots remaining to each tournament
    const tournamentsWithDetails = tournaments.map(tournament => ({
      ...tournament,
      participantsCount: tournament.participants.length,
      spotsRemaining: tournament.maxParticipants
        ? tournament.maxParticipants - tournament.participants.length
        : Infinity
    }))

    return NextResponse.json({ tournaments: tournamentsWithDetails }, { status: 200 })
  } catch (error) {
    console.error('Get tournaments error:', error)
    return NextResponse.json(
      { error: 'Failed to get tournaments' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/tournaments - Create a new tournament (admin only)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      gameId,
      name,
      description,
      type,
      format,
      entryFee,
      prizePool,
      prizeDistribution,
      platformFee,
      minParticipants,
      maxParticipants,
      startTime,
      endTime,
      registrationDeadline,
      skillLevel,
      isPremium,
      rules
    } = body

    // Validate required fields
    if (!gameId || !name || !startTime || !registrationDeadline) {
      return NextResponse.json(
        { error: 'Game ID, name, start time, and registration deadline are required' },
        { status: 400 }
      )
    }

    // Check if game exists
    const game = await db.game.findUnique({
      where: { id: gameId }
    })

    if (!game) {
      return NextResponse.json(
        { error: 'Game not found' },
        { status: 404 }
      )
    }

    // Create tournament
    const tournament = await db.tournament.create({
      data: {
        gameId,
        name,
        description,
        type: type || 'knockout',
        format: format || '1v1',
        entryFee: entryFee || 0,
        prizePool: prizePool || 0,
        prizeDistribution: prizeDistribution ? JSON.stringify(prizeDistribution) : null,
        platformFee: platformFee || 0.1,
        minParticipants: minParticipants || 4,
        maxParticipants,
        startTime: new Date(startTime),
        endTime: endTime ? new Date(endTime) : null,
        registrationDeadline: new Date(registrationDeadline),
        skillLevel: skillLevel || 'all',
        isPremium: isPremium || false,
        rules
      },
      include: {
        game: true
      }
    })

    return NextResponse.json(
      { message: 'Tournament created successfully', tournament },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create tournament error:', error)
    return NextResponse.json(
      { error: 'Failed to create tournament' },
      { status: 500 }
    )
  }
}
