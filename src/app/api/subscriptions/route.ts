import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cookies } from 'next/headers'

/**
 * GET /api/subscriptions - Get user's subscriptions
 */
export async function GET() {
  try {
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const subscriptions = await db.subscription.findMany({
      where: { userId },
      include: {
        plan: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ subscriptions }, { status: 200 })
  } catch (error) {
    console.error('Get subscriptions error:', error)
    return NextResponse.json(
      { error: 'Failed to get subscriptions' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/subscriptions - Create a new subscription (requires payment)
 */
export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const userId = cookieStore.get('userId')?.value

    if (!userId) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { planId, billingCycle } = body

    if (!planId) {
      return NextResponse.json(
        { error: 'Plan ID is required' },
        { status: 400 }
      )
    }

    // Check if plan exists
    const plan = await db.subscriptionPlan.findUnique({
      where: { id: planId }
    })

    if (!plan) {
      return NextResponse.json(
        { error: 'Plan not found' },
        { status: 404 }
      )
    }

    // Check if user already has an active subscription for this plan
    const existingSubscription = await db.subscription.findFirst({
      where: {
        userId,
        planId,
        status: 'active'
      }
    })

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'You already have an active subscription to this plan' },
        { status: 400 }
      )
    }

    // Determine price and duration
    const price = billingCycle === 'yearly' ? plan.priceYearly : plan.priceMonthly
    const durationDays = billingCycle === 'yearly' ? 365 : 30

    // Return payment info (actual payment should be processed via /api/payments/initiate)
    return NextResponse.json(
      {
        message: 'Subscription payment required',
        subscription: {
          planId,
          planName: plan.name,
          price,
          billingCycle: billingCycle || 'monthly',
          currency: plan.currency
        }
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Create subscription error:', error)
    return NextResponse.json(
      { error: 'Failed to create subscription' },
      { status: 500 }
    )
  }
}
