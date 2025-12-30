import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * GET /api/tournaments/[id] - Get tournament details
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const tournament = await db.tournament.findUnique({
      where: { id },
      include: {
        game: {
          select: {
            id: true,
            name: true,
            slug: true,
            icon: true,
            category: true,
            minPlayers: true,
            maxPlayers: true
          }
        },
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
                skillLevel: true
              }
            }
          },
          orderBy: { joinedAt: 'asc' }
        }
      }
    })

    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      )
    }

    // Parse prize distribution if it's a string
    let prizeDistribution = null
    if (tournament.prizeDistribution) {
      try {
        prizeDistribution = JSON.parse(tournament.prizeDistribution)
      } catch (error) {
        console.error('Failed to parse prize distribution:', error)
      }
    }

    return NextResponse.json({
      tournament: {
        ...tournament,
        prizeDistribution,
        participantsCount: tournament.participants.length,
        spotsRemaining: tournament.maxParticipants
          ? tournament.maxParticipants - tournament.participants.length
          : Infinity
      }
    }, { status: 200 })
  } catch (error) {
    console.error('Get tournament error:', error)
    return NextResponse.json(
      { error: 'Failed to get tournament' },
      { status: 500 }
    )
  }
}
