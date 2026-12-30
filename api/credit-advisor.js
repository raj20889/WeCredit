const numericFields = [
  'visits',
  'averagePurchase',
  'monthlyPurchase',
  'totalPurchases',
  'repayments',
  'outstanding',
  'onTimePayments',
  'latePayments',
  'missedPayments',
  'currentCreditLimit',
  'requestedAmount',
  'suggestedAdditionalCredit',
]

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: 'Gemini is not configured. Set GEMINI_API_KEY in deployment environment variables.' })
  }

  const { question, customer, policy, history } = req.body || {}
  if (typeof question !== 'string' || !question.trim() || question.length > 1000 || !customer || typeof customer !== 'object') {
    return res.status(400).json({ error: 'A question and customer summary are required.' })
  }

  const safeCustomer = {}
  for (const field of numericFields) {
    const value = Number(customer[field])
    if (!Number.isFinite(value) || value < 0) {
      return res.status(400).json({ error: 'Customer summary contains invalid numeric data.' })
    }
    safeCustomer[field] = value
  }
  safeCustomer.customerSince = typeof customer.customerSince === 'string' ? customer.customerSince.slice(0, 40) : 'Unknown'
  safeCustomer.paymentHistory = Array.isArray(customer.paymentHistory)
    ? customer.paymentHistory.slice(0, 20).map(transaction => ({
        type: String(transaction.type || '').slice(0, 40),
        amount: Number.isFinite(Number(transaction.amount)) ? Math.max(0, Number(transaction.amount)) : 0,
        date: String(transaction.date || '').slice(0, 40),
        status: String(transaction.status || '').slice(0, 30),
      }))
    : []
  const safePolicy = {
    overdueHandling: ['Review', 'Reject', 'Allow manually'].includes(policy?.overdueHandling) ? policy.overdueHandling : 'Review',
    lowDataHandling: ['Insufficient data', 'Manual review'].includes(policy?.lowDataHandling) ? policy.lowDataHandling : 'Insufficient data',
  }
  const safeHistory = Array.isArray(history)
    ? history.slice(-8).filter(message => ['user', 'assistant'].includes(message.role) && typeof message.text === 'string').map(message => ({
        role: message.role,
        text: message.text.slice(0, 500),
      }))
    : []

  const prompt = [
    'You are a cautious credit decision-support assistant for a small shop, not an automated lender.',
    'Use only the supplied purchase and repayment history. Do not infer protected or demographic characteristics.',
    'Do not make a final lending decision. Clearly label your output as a recommendation for the shopkeeper to review.',
    `Apply these shop policies: ${JSON.stringify(safePolicy)}. When overdueHandling is Reject and there are any late or missed payments, recommend INR 0. Consider outstanding balance, requested amount and limited history. If evidence is insufficient, say manual review is needed.`,
    'Never recommend additional credit above suggestedAdditionalCredit. Explain the main supporting and risk factors, then state a cautious maximum additional amount in INR.',
    safeHistory.length ? `Recent conversation: ${JSON.stringify(safeHistory)}` : '',
    `Question: ${question.trim()}`,
    `Customer financial summary (INR): ${JSON.stringify(safeCustomer)}`,
  ].join('\n\n')

  try {
    const model = process.env.GEMINI_MODEL || 'gemini-helium'
    const requestUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`
    const requestOptions = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: 'Be concise, factual, and conservative. Never present an assessment as guaranteed or legally binding.' }],
        },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1500,
          thinkingConfig: { thinkingLevel: 'minimal' },
        },
      }),
    }
    let googleResponse = await fetch(requestUrl, requestOptions)
    if (googleResponse.status === 503) {
      await new Promise(resolve => setTimeout(resolve, 800))
      googleResponse = await fetch(requestUrl, requestOptions)
    }
    const data = await googleResponse.json()
    if (!googleResponse.ok) {
      console.error('Gemini request failed:', googleResponse.status)
      if (googleResponse.status === 401 || googleResponse.status === 403) {
        return res.status(502).json({ error: 'Gemini rejected the API key or API access. Verify the key and project permissions.' })
      }
      if (googleResponse.status === 404) {
        return res.status(502).json({ error: 'The configured Gemini model is unavailable. Set GEMINI_MODEL to a supported model ID.' })
      }
      if (googleResponse.status === 429) {
        return res.status(503).json({ error: 'Gemini rate limit or quota reached. Wait a little or check the API quota and billing.' })
      }
      if (googleResponse.status === 503) {
        return res.status(503).json({ error: 'Gemini is temporarily busy. Wait a moment, then retry the assessment.' })
      }
      return res.status(502).json({ error: 'Gemini could not complete the assessment. Try again later.' })
    }
    const text = data.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim()
    if (!text) {
      console.error('Gemini returned no assessment:', JSON.stringify({
        promptFeedback: data.promptFeedback?.blockReason || null,
        finishReason: data.candidates?.[0]?.finishReason || null,
        candidateCount: data.candidates?.length || 0,
        partKeys: data.candidates?.[0]?.content?.parts?.map(part => Object.keys(part)) || [],
      }))
      return res.status(502).json({ error: 'Gemini returned no assessment. Try again.' })
    }
    return res.status(200).json({ text })
  } catch (error) {
    console.error('Credit assessment request failed:', error?.name || 'Unknown error')
    return res.status(502).json({ error: 'Could not reach Gemini. Check your connection and try again.' })
  }
}
