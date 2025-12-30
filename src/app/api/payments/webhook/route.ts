import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import crypto from 'crypto'

/**
 * Lenco webhook handler
 * This endpoint receives notifications from Lenco about payment status updates
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Verify webhook signature (if Lenco provides one)
    // For now, we'll trust the request but implement signature verification in production

    const {
      event,
      data: {
        reference,
        status,
        id: lencoId,
        lencoReference
      }
    } = body

    console.log('Lenco webhook received:', { event, reference, status, lencoId })

    // Find payment by provider reference or transaction ID
    const payment = await db.payment.findFirst({
      where: {
        OR: [
          { providerReference: lencoId },
          { transactionId: reference }
        ]
      }
    })

    if (!payment) {
      console.log('Payment not found for webhook:', reference)
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      )
    }

    // Update payment status
    const newStatus = status === 'successful' ? 'successful' : status === 'failed' ? 'failed' : 'pending'

    const updatedPayment = await db.payment.update({
      where: { id: payment.id },
      data: { status: newStatus }
    })

    // If payment successful, process the payment
    if (newStatus === 'successful') {
      console.log('Payment successful, processing:', payment.id)

      // Update user wallet if it's a wallet topup
      if (payment.type === 'wallet_topup') {
        await db.user.update({
          where: { id: payment.userId },
          data: {
            walletBalance: {
              increment: payment.amount
            }
          }
        })
      }

      // Handle subscription payment
      if (payment.type === 'subscription') {
        const metadata = JSON.parse(payment.metadata || '{}')
        if (metadata.planId) {
          const existingSubscription = await db.subscription.findFirst({
            where: {
              userId: payment.userId,
              planId: metadata.planId
            }
          })

          if (existingSubscription) {
            // Extend existing subscription
            await db.subscription.update({
              where: { id: existingSubscription.id },
              data: {
                status: 'active',
                endDate: existingSubscription.endDate > new Date()
                  ? new Date(existingSubscription.endDate.getTime() + 30 * 24 * 60 * 60 * 1000)
                  : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                autoRenew: true
              }
            })
          } else {
            // Create new subscription
            await db.subscription.create({
              data: {
                userId: payment.userId,
                planId: metadata.planId,
                status: 'active',
                startDate: new Date(),
                endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                billingCycle: 'monthly',
                autoRenew: true
              }
            })
          }

          // Create notification
          await db.notification.create({
            data: {
              userId: payment.userId,
              type: 'subscription_activated',
              title: 'Subscription Activated',
              message: 'Your subscription has been activated successfully!',
              metadata: JSON.stringify({ paymentId: payment.id })
            }
          })
        }
      }

      // Handle tournament entry payment
      if (payment.type === 'tournament_entry') {
        const metadata = JSON.parse(payment.metadata || '{}')
        if (metadata.tournamentId) {
          // Mark participant as paid
          await db.tournamentParticipant.updateMany({
            where: {
              tournamentId: metadata.tournamentId,
              userId: payment.userId
            },
            data: { hasPaid: true }
          })

          // Create notification
          await db.notification.create({
            data: {
              userId: payment.userId,
              type: 'tournament_entry_confirmed',
              title: 'Tournament Entry Confirmed',
              message: 'Your tournament entry has been confirmed. Good luck!',
              metadata: JSON.stringify({ paymentId: payment.id, tournamentId: metadata.tournamentId })
            }
          })
        }
      }

      // Create success notification
      await db.notification.create({
        data: {
          userId: payment.userId,
          type: 'payment_success',
          title: 'Payment Successful',
          message: `Your ${payment.type} payment of K${payment.amount} was successful!`,
          metadata: JSON.stringify({ paymentId: payment.id })
        }
      })
    }

    return NextResponse.json(
      { message: 'Webhook processed successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Webhook processing error:', error)
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    )
  }
}
