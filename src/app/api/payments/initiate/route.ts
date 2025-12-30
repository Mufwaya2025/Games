import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { initiateCollection, generateReference, normalizePhoneNumber, getOperatorFromPhone } from '@/lib/lenco'
import { cookies } from 'next/headers'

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
    const { type, amount, phone, operator, country, tournamentId, planId } = body

    // Validate required fields
    if (!type || !amount || !phone) {
      return NextResponse.json(
        { error: 'Type, amount, and phone are required' },
        { status: 400 }
      )
    }

    // Validate payment type
    const validTypes = ['subscription', 'tournament_entry', 'wallet_topup', 'withdrawal']
    if (!validTypes.includes(type)) {
      return NextResponse.json(
        { error: 'Invalid payment type' },
        { status: 400 }
      )
    }

    // Get user
    const user = await db.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Normalize phone number
    const normalizedPhone = normalizePhoneNumber(phone, country || 'zm')
    const phoneOperator = operator || getOperatorFromPhone(normalizedPhone, country || 'zm')

    // Generate reference
    const reference = generateReference(type)

    // Initiate collection with Lenco
    const lencoResponse = await initiateCollection({
      amount,
      reference,
      phone: normalizedPhone,
      operator: phoneOperator,
      country: country || 'zm',
      bearer: 'customer'
    })

    // Create payment record
    const payment = await db.payment.create({
      data: {
        userId,
        type,
        amount,
        status: 'pending',
        paymentMethod: 'lenco_mobile_money',
        paymentProvider: 'lenco',
        providerReference: lencoResponse.data.id,
        transactionId: reference,
        fee: parseFloat(lencoResponse.data.fee || '0'),
        bearer: lencoResponse.data.bearer,
        description: `${type} payment`,
        metadata: JSON.stringify({
          lencoReference: lencoResponse.data.lencoReference,
          tournamentId,
          planId
        })
      }
    })

    return NextResponse.json(
      {
        message: 'Payment initiated successfully',
        payment: {
          id: payment.id,
          reference: payment.transactionId,
          amount: payment.amount,
          status: payment.status,
          lencoReference: lencoResponse.data.lencoReference,
          lencoStatus: lencoResponse.data.status
        },
        instructions: 'Please complete the payment authorization on your phone'
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error('Payment initiation error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to initiate payment' },
      { status: 500 }
    )
  }
}
