import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

/**
 * POST /api/tournaments/[id]/join - Join a tournament
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const { id: tournamentId } = await params

    // Check if tournament exists
    const tournament = await db.tournament.findUnique({
      where: { id: tournamentId },
      include: {
        participants: true
      }
    })

    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      )
    }

    // Check if tournament is still accepting registrations
    if (tournament.status !== 'upcoming') {
      return NextResponse.json(
        { error: 'Tournament is not accepting registrations' },
        { status: 400 }
      )
    }

    // Check if registration deadline has passed
    if (new Date(tournament.registrationDeadline) < new Date()) {
      return NextResponse.json(
        { error: 'Registration deadline has passed' },
        { status: 400 }
      )
    }

    // Check if tournament is full
    if (tournament.maxParticipants && tournament.participants.length >= tournament.maxParticipants) {
      return NextResponse.json(
        { error: 'Tournament is full' },
        { status: 400 }
      )
    }

    // Check if user is already registered
    const existingParticipant = await db.tournamentParticipant.findFirst({
      where: {
        tournamentId,
        userId
      }
    })

    if (existingParticipant) {
      return NextResponse.json(
        { error: 'You are already registered for this tournament' },
        { status: 400 }
      )
    }

    // Check if tournament is premium and user has active subscription
    if (tournament.isPremium) {
      const activeSubscription = await db.subscription.findFirst({
        where: {
          userId,
          status: 'active',
          endDate: {
            gt: new Date()
          }
        }
      })

      if (!activeSubscription) {
        return NextResponse.json(
          { error: 'This is a premium-only tournament. Please upgrade your subscription.' },
          { status: 403 }
        )
      }
    }

    // Create tournament participant
    const participant = await db.tournamentParticipant.create({
      data: {
        tournamentId,
        userId,
        status: 'registered',
        hasPaid: tournament.entryFee === 0 // Auto-mark as paid if no entry fee
      }
    })

    // Update current participants count
    await db.tournament.update({
      where: { id: tournamentId },
      data: {
        currentParticipants: tournament.currentParticipants + 1
      }
    })

    // If there's an entry fee, return payment info
    if (tournament.entryFee > 0) {
      return NextResponse.json(
        {
          message: 'Registration successful. Please complete payment to confirm your entry.',
          participant: {
            id: participant.id,
            tournamentId,
            hasPaid: false
          },
          paymentRequired: {
            amount: tournament.entryFee,
            currency: 'ZMW',
            description: `Tournament entry fee: ${tournament.name}`
          }
        },
        { status: 200 }
      )
    }

    // No entry fee, registration complete
    return NextResponse.json(
      {
        message: 'Registration successful!',
        participant: {
          id: participant.id,
          tournamentId,
          hasPaid: true
        }
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Join tournament error:', error)
    return NextResponse.json(
      { error: 'Failed to join tournament' },
      { status: 500 }
    )
  }
}
