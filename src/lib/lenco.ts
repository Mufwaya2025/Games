// Lenco API integration for mobile money collections

const LENCO_API_BASE = 'https://api.lenco.co/access/v2'

// Get API key from environment variables
const getLencoApiKey = () => {
  return process.env.LENCO_API_KEY || process.env.NEXT_PUBLIC_LENCO_API_KEY
}

export interface LencoCollectionRequest {
  amount: number
  reference: string
  phone: string
  operator: 'airtel' | 'mtn' | 'tnm'
  country?: 'zm' | 'mw'
  bearer?: 'merchant' | 'customer'
}

export interface LencoCollectionResponse {
  status: boolean
  message: string
  data: {
    id: string
    initiatedAt: string
    completedAt: string | null
    amount: string
    fee: string | null
    bearer: 'merchant' | 'customer'
    currency: string
    reference: string
    lencoReference: string
    type: 'mobile-money'
    status: 'pending' | 'successful' | 'failed' | 'pay-offline'
    source: 'api'
    reasonForFailure: string | null
    settlementStatus: 'pending' | 'settled' | null
    mobileMoneyDetails: {
      country: string
      phone: string
      operator: string
      accountName: string | null
      operatorTransactionId: string | null
    } | null
  }
}

/**
 * Initiate a mobile money collection request via Lenco
 */
export async function initiateCollection(
  request: LencoCollectionRequest
): Promise<LencoCollectionResponse> {
  try {
    const apiKey = getLencoApiKey()

    if (!apiKey) {
      throw new Error('Lenco API key not configured')
    }

    const response = await fetch(`${LENCO_API_BASE}/collections/mobile-money`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(request)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to initiate collection')
    }

    return data
  } catch (error) {
    console.error('Lenco collection error:', error)
    throw error
  }
}

/**
 * Check collection status by reference
 */
export async function getCollectionStatus(
  reference: string
): Promise<LencoCollectionResponse> {
  try {
    const apiKey = getLencoApiKey()

    if (!apiKey) {
      throw new Error('Lenco API key not configured')
    }

    const response = await fetch(`${LENCO_API_BASE}/collections/status/${reference}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Failed to get collection status')
    }

    return data
  } catch (error) {
    console.error('Lenco status check error:', error)
    throw error
  }
}

/**
 * Generate a unique reference for transactions
 */
export function generateReference(prefix: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 8)
  return `${prefix}_${timestamp}_${random}`
}

/**
 * Extract phone number without country code (Lenco expects 10 digits)
 */
export function normalizePhoneNumber(phone: string, country: 'zm' | 'mw' = 'zm'): string {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '')

  // Add country code if missing
  if (cleaned.length === 9) {
    return (country === 'zm' ? '260' : '265') + cleaned
  }

  return cleaned
}

/**
 * Get operator from phone number (for Zambia: Airtel, MTN; for Malawi: Airtel, TNM)
 */
export function getOperatorFromPhone(phone: string, country: 'zm' | 'mw' = 'zm'): 'airtel' | 'mtn' | 'tnm' {
  const cleaned = phone.replace(/\D/g, '')

  if (country === 'zm') {
    // Zambia: Airtel starts with 097, 098, 077, 078
    if (/^(97|98|77|78)/.test(cleaned.slice(-9))) {
      return 'airtel'
    }
    // MTN starts with 096, 095, 076, 075
    if (/^(96|95|76|75)/.test(cleaned.slice(-9))) {
      return 'mtn'
    }
  } else if (country === 'mw') {
    // Malawi: Airtel starts with 099, 088
    if (/^(99|88)/.test(cleaned.slice(-9))) {
      return 'airtel'
    }
    // TNM starts with 088, 099 (shared with Airtel, need more context)
    // Defaulting to airtel/t based on other criteria in production
    return 'tnm'
  }

  // Default to Airtel if unable to determine
  return 'airtel'
}
