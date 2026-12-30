import assert from 'node:assert/strict'
import test from 'node:test'
import { assessCredit, getCommitmentOutcome } from './creditAssessment.js'

const customer = {
  id: 'CUS-1',
  name: 'Test Customer',
  since: 'Jan 2025',
  outstanding: 100,
  creditLimit: 5000,
  onTime: 3,
  late: 0,
  missed: 0,
}

const transactions = [
  { id: 'TX-1', customerId: 'CUS-1', type: 'Credit Purchase', amount: 1000, date: '2026-01-10', status: 'Outstanding' },
  { id: 'TX-2', customerId: 'CUS-1', type: 'Cash Purchase', amount: 500, date: '2026-02-10', status: 'Paid' },
  { id: 'TX-3', customerId: 'CUS-1', type: 'Repayment', amount: 900, date: '2026-02-15', status: 'Collected' },
]

test('scores a sufficiently documented customer and reports component weights', () => {
  const result = assessCredit(customer, transactions, { limit: 250, overdue: 'Allow manually' }, new Date('2026-04-01T12:00:00'))

  assert.equal(result.available, true)
  assert.equal(result.components.length, 5)
  assert.equal(result.components.reduce((total, item) => total + item.weight, 0), 1)
  assert.ok(result.score >= 0 && result.score <= 100)
  assert.ok(result.additionalCredit <= 250)
  assert.equal(result.outstanding, 100)
  assert.equal(result.repaymentCount, 1)
})

test('withholds score and recommendation when transaction evidence is insufficient', () => {
  const result = assessCredit(customer, transactions.slice(0, 2), { limit: 250 })

  assert.equal(result.available, false)
  assert.equal(result.score, null)
  assert.equal(result.additionalCredit, null)
  assert.equal(result.riskLevel, 'Insufficient Data')
  assert.ok(result.insufficientReasons.length > 0)
})

test('recalculates the recommendation from changed transaction and balance data', () => {
  const original = assessCredit(customer, transactions, { limit: 2000, overdue: 'Allow manually' }, new Date('2026-04-01T12:00:00'))
  const updatedCustomer = { ...customer, outstanding: 1100 }
  const updatedTransactions = [
    { ...transactions[0], amount: 2000 },
    ...transactions.slice(1),
    { id: 'TX-4', customerId: 'CUS-1', type: 'Credit Purchase', amount: 1000, date: '2026-03-10', status: 'Outstanding' },
  ]
  const updated = assessCredit(updatedCustomer, updatedTransactions, { limit: 2000, overdue: 'Allow manually' }, new Date('2026-04-01T12:00:00'))

  assert.equal(updated.transactionCount, original.transactionCount + 1)
  assert.equal(updated.outstanding, 1100)
  assert.notEqual(updated.score, original.score)
  assert.ok(updated.additionalCredit <= 2000)
})

test('classifies payment commitment dates and handles missing or invalid commitments', () => {
  assert.equal(getCommitmentOutcome({ type: 'Repayment', date: '2026-02-15', commitmentDate: '2026-02-15' }), 'onTime')
  assert.equal(getCommitmentOutcome({ type: 'Repayment', date: '2026-02-16', commitmentDate: '2026-02-15' }), 'late')
  assert.equal(getCommitmentOutcome({ type: 'Repayment', date: '2026-02-15' }), null)
  assert.equal(getCommitmentOutcome({ type: 'Repayment', date: 'not a date', commitmentDate: '2026-02-15' }), null)
})

test('recalculates timeliness directly when a repayment commitment changes', () => {
  const records = transactions.map(transaction => transaction.type === 'Repayment'
    ? { ...transaction, commitmentDate: '2026-02-15' }
    : transaction)
  const onTime = assessCredit({ ...customer, onTime: 0, late: 0, missed: 0 }, records, { limit: 2000, overdue: 'Allow manually' }, new Date('2026-04-01T12:00:00'))
  const lateRecords = records.map(transaction => transaction.type === 'Repayment'
    ? { ...transaction, commitmentDate: '2026-02-14' }
    : transaction)
  const late = assessCredit({ ...customer, onTime: 0, late: 0, missed: 0 }, lateRecords, { limit: 2000, overdue: 'Allow manually' }, new Date('2026-04-01T12:00:00'))

  assert.equal(onTime.onTimePayments, 1)
  assert.equal(late.delayedPayments, 1)
  assert.ok(late.score < onTime.score)
})

test('blocks additional credit for missed payments with an outstanding balance', () => {
  const result = assessCredit(
    { ...customer, missed: 1 },
    transactions,
    { limit: 2000, overdue: 'Allow manually' },
    new Date('2026-04-01T12:00:00'),
  )

  assert.equal(result.available, true)
  assert.equal(result.additionalCredit, 0)
  assert.ok(result.insights.some(insight => insight.includes('pending dues')))
})

test('classifies all documented credit-score risk bands', () => {
  const scenarios = [
    {
      customer: { ...customer, onTime: 3, late: 0, missed: 0, outstanding: 100 },
      repayment: 900,
      creditLimit: 5000,
      expected: 'Low Risk',
    },
    {
      customer: { ...customer, onTime: 2, late: 1, missed: 0, outstanding: 100 },
      repayment: 900,
      creditLimit: 5000,
      expected: 'Moderate Risk',
    },
    {
      customer: { ...customer, onTime: 0, late: 1, missed: 0, outstanding: 300 },
      repayment: 700,
      creditLimit: 3000,
      expected: 'High Risk',
    },
    {
      customer: { ...customer, onTime: 0, late: 0, missed: 1, outstanding: 3000 },
      repayment: 100,
      creditLimit: 3000,
      expected: 'Very High Risk',
    },
  ]

  for (const scenario of scenarios) {
    const records = transactions.map(transaction => transaction.type === 'Repayment'
      ? { ...transaction, amount: scenario.repayment }
      : transaction)
    const result = assessCredit(
      { ...scenario.customer, creditLimit: scenario.creditLimit },
      records,
      { limit: 2000, overdue: 'Allow manually' },
      new Date('2026-04-01T12:00:00'),
    )
    assert.equal(result.riskLevel, scenario.expected)
  }
})
