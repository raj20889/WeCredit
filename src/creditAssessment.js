const SCORE_WEIGHTS = {
  repaymentHistory: 0.35,
  paymentTimeliness: 0.25,
  outstandingBalance: 0.15,
  purchaseConsistency: 0.15,
  customerRelationship: 0.1,
}

const PURCHASE_TYPES = new Set(['Credit Purchase', 'Cash Purchase', 'Purchase'])

function finiteNonNegative(value) {
  if (value === null || value === undefined || (typeof value === 'string' && !value.trim())) return null
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : null
}

function parseDate(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  const text = value.trim()
  const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  const parsed = isoDate
    ? new Date(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]), 12)
    : new Date(text)
  if (!Number.isFinite(parsed.getTime())) return null
  return {
    year: parsed.getFullYear(),
    month: parsed.getMonth(),
    day: parsed.getDate(),
    ordinal: Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()),
  }
}

function monthDistance(first, last) {
  return Math.max(0, (last.year - first.year) * 12 + last.month - first.month)
}

function monthKey(date) {
  return `${date.year}-${String(date.month + 1).padStart(2, '0')}`
}

function transactionMatchesCustomer(transaction, customer) {
  return transaction.customerId === customer.id
    || (!transaction.customerId && transaction.customer === customer.name)
}

function customerTransactions(customer, transactions) {
  if (!customer || !Array.isArray(transactions)) return []
  return transactions.filter(transaction => (
    transaction
    && transactionMatchesCustomer(transaction, customer)
    && typeof transaction.type === 'string'
    && finiteNonNegative(transaction.amount) > 0
  ))
}

function sumAmounts(transactions, predicate) {
  return transactions.reduce((sum, transaction) => (
    predicate(transaction) ? sum + Number(transaction.amount) : sum
  ), 0)
}

function getOutstandingBalance(customer, transactions) {
  const savedBalance = finiteNonNegative(customer?.outstanding)
  if (savedBalance !== null) return savedBalance
  const creditIssued = sumAmounts(transactions, transaction => transaction.type === 'Credit Purchase')
  const repaid = sumAmounts(transactions, transaction => transaction.type === 'Repayment')
  return Math.max(0, creditIssued - repaid)
}

function paymentCounts(customer, transactions) {
  const counts = {
    onTime: finiteNonNegative(customer?.onTime) || 0,
    late: finiteNonNegative(customer?.late) || 0,
    missed: finiteNonNegative(customer?.missed) || 0,
  }
  for (const transaction of transactions) {
    const outcome = getCommitmentOutcome(transaction)
    if (outcome) counts[outcome] += 1
  }
  return counts
}

export function getCommitmentOutcome(transaction) {
  if (transaction?.type !== 'Repayment' || !transaction.commitmentDate) return null
  const paidDate = parseDate(transaction.date)
  const commitmentDate = parseDate(transaction.commitmentDate)
  if (!paidDate || !commitmentDate) return null
  return paidDate.ordinal <= commitmentDate.ordinal ? 'onTime' : 'late'
}

// Repayment history is the share of settled plus currently owing credit already repaid.
function scoreRepaymentHistory(repayments, outstanding) {
  const totalSettledOrOwing = repayments + outstanding
  if (totalSettledOrOwing <= 0) return null
  return Math.min(100, repayments / totalSettledOrOwing * 100)
}

// Timeliness rewards on-time commitments and counts both late and missed payments against it.
function scorePaymentTimeliness(counts) {
  const total = counts.onTime + counts.late + counts.missed
  if (total <= 0) return null
  return counts.onTime / total * 100
}

// Lower utilization of the customer's limit (or recorded credit issued) earns a higher score.
function scoreOutstandingBalance(outstanding, creditLimit, creditIssued) {
  const limit = creditLimit ?? creditIssued
  if (limit <= 0) return null
  return Math.max(0, 100 * (1 - Math.min(1, outstanding / limit)))
}

// Consistency is the percentage of observed calendar months containing a recorded purchase.
function scorePurchaseConsistency(purchases) {
  const dates = purchases.map(transaction => parseDate(transaction.date)).filter(Boolean)
  if (dates.length < 2) return null
  dates.sort((left, right) => left.ordinal - right.ordinal)
  const activeMonths = new Set(dates.map(monthKey)).size
  const observedMonths = monthDistance(dates[0], dates[dates.length - 1]) + 1
  return Math.min(100, activeMonths / observedMonths * 100)
}

// Relationship score combines up to one year of tenure with purchase activity over that tenure.
function scoreCustomerRelationship(customer, transactions, purchases, now) {
  const customerSince = parseDate(customer?.since)
  const activityDates = transactions.map(transaction => parseDate(transaction.date)).filter(Boolean)
  const start = customerSince || activityDates.sort((left, right) => left.ordinal - right.ordinal)[0]
  const current = parseDate(now.toISOString().slice(0, 10))
  if (!start || !current) return null

  const tenureMonths = monthDistance(start, current)
  const tenureScore = Math.min(100, tenureMonths / 12 * 100)
  const purchaseDates = purchases.map(transaction => parseDate(transaction.date)).filter(Boolean)
  const activeMonths = new Set(purchaseDates.map(monthKey)).size
  const observedMonths = Math.max(1, monthDistance(start, current) + 1)
  const engagementScore = Math.min(100, activeMonths / observedMonths * 100)
  return tenureScore * 0.6 + engagementScore * 0.4
}

function classifyRisk(score) {
  if (score >= 85) return { level: 'Low Risk', className: 'low' }
  if (score >= 70) return { level: 'Moderate Risk', className: 'moderate' }
  if (score >= 50) return { level: 'High Risk', className: 'high' }
  return { level: 'Very High Risk', className: 'very-high' }
}

function formatRupees(amount) {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`
}

function paymentTrend(transactions) {
  const datedRepayments = transactions
    .filter(transaction => getCommitmentOutcome(transaction))
    .map(transaction => ({ transaction, date: parseDate(transaction.date), outcome: getCommitmentOutcome(transaction) }))
    .sort((left, right) => left.date.ordinal - right.date.ordinal)
  if (datedRepayments.length < 4) return null
  const midpoint = Math.floor(datedRepayments.length / 2)
  const older = datedRepayments.slice(0, midpoint)
  const recent = datedRepayments.slice(midpoint)
  const olderRate = older.filter(item => item.outcome === 'onTime').length / older.length
  const recentRate = recent.filter(item => item.outcome === 'onTime').length / recent.length
  if (recentRate > olderRate) return 'Customer repayment behaviour has improved in more recent recorded payments.'
  if (recentRate < olderRate) return 'Customer repayment behaviour has worsened in more recent recorded payments.'
  return null
}

function buildInsights(transactions, outstanding, counts) {
  const insights = []
  const delayed = counts.late + counts.missed
  const repayments = transactions.filter(transaction => transaction.type === 'Repayment')

  if (counts.onTime > 0 && delayed === 0) {
    insights.push('Customer has maintained a consistent repayment history.')
  } else if (counts.onTime > 0 && counts.onTime > delayed) {
    insights.push(`Customer has made ${counts.onTime} on-time and ${delayed} delayed or missed payments.`)
  } else if (delayed > 0) {
    insights.push(`Customer has made ${delayed} delayed or missed payments.`)
  } else if (repayments.length === 0) {
    insights.push('No repayment transactions are recorded for this customer.')
  }

  if (outstanding > 0) {
    insights.push(`Customer has an outstanding balance of ${formatRupees(outstanding)}.`)
  }
  if (counts.missed > 0 && outstanding > 0) {
    insights.push('Additional credit is not recommended until pending dues are cleared.')
  }

  const trend = paymentTrend(transactions)
  if (trend) insights.push(trend)
  if (insights.length === 0) {
    insights.push(counts.onTime + counts.late + counts.missed > 0
      ? `No late or missed payments are recorded across ${transactions.length} valid transactions.`
      : 'Payment timeliness is not recorded for this customer.')
  }
  return insights
}

function insufficientResult(transactions, purchases, creditPurchases, repayments, outstanding, counts, reasons) {
  return {
    available: false,
    score: null,
    riskLevel: 'Insufficient Data',
    riskClass: 'insufficient',
    additionalCredit: null,
    outstanding,
    transactionCount: transactions.length,
    purchaseCount: purchases.length,
    repaymentCount: repayments.length,
    delayedPayments: counts.late + counts.missed,
    onTimePayments: counts.onTime,
    components: [],
    insights: buildInsights(transactions, outstanding, counts),
    reasons,
    insufficientReasons: reasons,
    creditIssued: sumAmounts(creditPurchases, () => true),
    repayments: sumAmounts(repayments, () => true),
    policyReview: false,
  }
}

export function assessCredit(customer, allTransactions, policy = {}, now = new Date()) {
  const transactions = customerTransactions(customer, allTransactions)
  const purchases = transactions.filter(transaction => PURCHASE_TYPES.has(transaction.type))
  const creditPurchases = transactions.filter(transaction => transaction.type === 'Credit Purchase')
  const repaymentTransactions = transactions.filter(transaction => transaction.type === 'Repayment')
  const outstanding = getOutstandingBalance(customer, transactions)
  const counts = paymentCounts(customer, transactions)
  const purchaseDates = purchases.map(transaction => parseDate(transaction.date)).filter(Boolean)
  const datedMonths = new Set(purchaseDates.map(monthKey))
  const insufficientReasons = []

  if (transactions.length < 3) insufficientReasons.push('At least 3 valid customer transactions are needed.')
  if (creditPurchases.length === 0) insufficientReasons.push('No credit purchase is recorded.')
  if (repaymentTransactions.length === 0) insufficientReasons.push('No repayment is recorded.')
  if (purchaseDates.length < 2) insufficientReasons.push('At least 2 dated purchase transactions are needed to assess purchase consistency.')
  if (counts.onTime + counts.late + counts.missed === 0) {
    insufficientReasons.push('Payment timeliness is unknown; record a repayment commitment date to assess it.')
  }

  if (insufficientReasons.length) {
    return insufficientResult(
      transactions,
      purchases,
      creditPurchases,
      repaymentTransactions,
      outstanding,
      counts,
      insufficientReasons,
    )
  }

  const creditIssued = sumAmounts(creditPurchases, () => true)
  const repaid = sumAmounts(repaymentTransactions, () => true)
  const creditLimit = finiteNonNegative(customer?.creditLimit)
  const rawComponents = {
    repaymentHistory: scoreRepaymentHistory(repaid, outstanding),
    paymentTimeliness: scorePaymentTimeliness(counts),
    outstandingBalance: scoreOutstandingBalance(outstanding, creditLimit, creditIssued),
    purchaseConsistency: scorePurchaseConsistency(purchases),
    customerRelationship: scoreCustomerRelationship(customer, transactions, purchases, now),
  }

  for (const [name, score] of Object.entries(rawComponents)) {
    if (score === null || !Number.isFinite(score)) {
      insufficientReasons.push(`${name} cannot be calculated from the available records.`)
    }
  }
  if (insufficientReasons.length) {
    return insufficientResult(
      transactions,
      purchases,
      creditPurchases,
      repaymentTransactions,
      outstanding,
      counts,
      insufficientReasons,
    )
  }

  const componentNames = {
    repaymentHistory: 'Repayment history',
    paymentTimeliness: 'Payment timeliness',
    outstandingBalance: 'Outstanding balance',
    purchaseConsistency: 'Purchase consistency',
    customerRelationship: 'Customer relationship',
  }
  const components = Object.entries(rawComponents).map(([key, score]) => ({
    key,
    label: componentNames[key],
    weight: SCORE_WEIGHTS[key],
    score: Math.round(score),
  }))
  // Weighted total follows the five published score weights; round only for display/use.
  const score = Math.round(components.reduce((total, component) => (
    total + component.score * component.weight
  ), 0))
  const risk = classifyRisk(score)
  const delayedPayments = counts.late + counts.missed
  const shopLimit = finiteNonNegative(policy.limit) ?? 0
  const remainingCustomerLimit = creditLimit === null ? Infinity : Math.max(0, creditLimit - outstanding)
  const monthCount = Math.max(1, datedMonths.size
    ? monthDistance(
      purchaseDates.sort((left, right) => left.ordinal - right.ordinal)[0],
      purchaseDates[purchaseDates.length - 1],
    ) + 1
    : 1)
  const monthlyPurchases = purchases.reduce((total, transaction) => total + Number(transaction.amount), 0) / monthCount
  const repaymentCoverage = repaid + outstanding > 0 ? repaid / (repaid + outstanding) : 0
  const timelyRate = counts.onTime + delayedPayments > 0
    ? counts.onTime / (counts.onTime + delayedPayments)
    : 0
  const riskFactor = score >= 85 ? 0.75 : score >= 70 ? 0.55 : score >= 50 ? 0.3 : 0
  const patternBasedAmount = monthlyPurchases
    * riskFactor
    * (0.5 + repaymentCoverage / 2)
    * (0.5 + timelyRate / 2)
  const policyBlocks = delayedPayments > 0 && ['Review', 'Reject'].includes(policy.overdue)
  const pendingDues = counts.missed > 0 && outstanding > 0
  const additionalCredit = Math.floor(policyBlocks || pendingDues
    ? 0
    : Math.min(shopLimit, remainingCustomerLimit, patternBasedAmount))

  const reasons = [
    `Uses ${transactions.length} valid transactions, including ${purchases.length} purchases and ${repaymentTransactions.length} repayments.`,
    `Recorded repayments total ${formatRupees(repaid)}; current outstanding is ${formatRupees(outstanding)}.`,
    `Payment record: ${counts.onTime} on time, ${counts.late} late, ${counts.missed} missed.`,
    `Average recorded purchases: ${formatRupees(monthlyPurchases)} per observed month.`,
    `Repayment coverage: ${Math.round(repaymentCoverage * 100)}%; recorded on-time rate: ${Math.round(timelyRate * 100)}%.`,
    `Risk-band adjustment: ${Math.round(riskFactor * 100)}%.`,
    `Shop policy caps additional credit at ${formatRupees(shopLimit)}.`,
  ]
  if (policyBlocks) reasons.push('The shop policy requires review or rejects additional credit when payment issues are recorded.')
  if (pendingDues) reasons.push('An outstanding balance remains alongside missed payments.')
  if (creditLimit !== null) reasons.push(`Available within the customer's current credit limit: ${formatRupees(remainingCustomerLimit)}.`)

  return {
    available: true,
    score,
    riskLevel: risk.level,
    riskClass: risk.className,
    additionalCredit,
    outstanding,
    transactionCount: transactions.length,
    purchaseCount: purchases.length,
    repaymentCount: repaymentTransactions.length,
    creditIssued,
    repayments: repaid,
    onTimePayments: counts.onTime,
    delayedPayments,
    components,
    insights: buildInsights(transactions, outstanding, counts),
    reasons,
    insufficientReasons: [],
    policyReview: delayedPayments > 0 && policy.overdue === 'Review',
    monthlyPurchases,
  }
}
