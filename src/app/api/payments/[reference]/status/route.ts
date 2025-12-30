import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCollectionStatus } from '@/lib/lenco'
import { cookies } from 'next/headers'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ reference: string }> }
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

    const { reference } = await params

    // Find payment
    const payment = await db.payment.findFirst({
      where: {
        transactionId: reference,
        userId
      }
    })

    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      )
    }

    // Check status with Lenco if still pending
    if (payment.status === 'pending' && payment.providerReference) {
      try {
        const lencoResponse = await getCollectionStatus(payment.providerReference)

        // Update payment status based on Lenco response
        const newStatus = lencoResponse.data.status === 'successful'
          ? 'successful'
          : lencoResponse.data.status === 'failed'
          ? 'failed'
          : 'pending'

        await db.payment.update({
          where: { id: payment.id },
          data: { status: newStatus }
        })

        // If payment successful, update user wallet and process related actions
        if (newStatus === 'successful') {
          // Update wallet balance
          await db.user.update({
            where: { id: userId },
            data: {
              walletBalance: {
                increment: payment.type === 'wallet_topup' ? payment.amount : 0
              }
            }
          })

          // Handle subscription payment
          if (payment.type === 'subscription') {
            const metadata = JSON.parse(payment.metadata || '{}')
            if (metadata.planId) {
              // Create or update subscription
              const existingSubscription = await db.subscription.findFirst({
                where: {
                  userId,
                  planId: metadata.planId
                }
              })

              if (existingSubscription) {
                // Extend existing subscription
                await db.subscription.update({
                  where: { id: existingSubscription.id },
                  data: {
                    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Add 30 days
                    autoRenew: true
                  }
                })
              } else {
                // Create new subscription
                await db.subscription.create({
                  data: {
                    userId,
                    planId: metadata.planId,
                    status: 'active',
                    startDate: new Date(),
                    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                    billingCycle: 'monthly',
                    autoRenew: true
                  }
                })
              }
            }
          }
        }

        payment.status = newStatus
      } catch (error) {
        console.error('Lenco status check error:', error)
        // Don't fail the request if Lenco check fails, just return current status
      }
    }

    return NextResponse.json({
      payment: {
        id: payment.id,
        reference: payment.transactionId,
        amount: payment.amount,
        status: payment.status,
        type: payment.type,
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt
      }
    }, { status: 200 })
  } catch (error) {
    console.error('Payment status check error:', error)
    return NextResponse.json(
      { error: 'Failed to check payment status' },
      { status: 500 }
    )
  }
}
