import { useEffect, useState } from 'react'
import { assessCredit } from './creditAssessment.js'
import './App.css'

const customersSeed = [
  { id: 'CUS-1001', name: 'Ananya Gupta', phone: '9123400006', address: 'Patna, Bihar', since: 'Mar 2026', visits: 68, avgPurchase: 780, monthlyPurchase: 8600, totalPurchases: 42600, repayments: 40800, outstanding: 1800, onTime: 0, late: 0, missed: 0, creditLimit: 12000, status: 'Regular', lastVisit: 'Today' },
  { id: 'CUS-1002', name: 'Amit Sharma', phone: '9898989898', address: 'Rajendra Nagar, Patna', since: 'Apr 2026', visits: 56, avgPurchase: 690, monthlyPurchase: 7400, totalPurchases: 35400, repayments: 33100, outstanding: 2300, onTime: 0, late: 0, missed: 0, creditLimit: 10000, status: 'Regular', lastVisit: 'Today' },
  { id: 'CUS-1003', name: 'Priya Singh', phone: '9123456780', address: 'Kankarbagh, Patna', since: 'May 2026', visits: 49, avgPurchase: 620, monthlyPurchase: 6800, totalPurchases: 31800, repayments: 29500, outstanding: 2300, onTime: 0, late: 0, missed: 0, creditLimit: 9000, status: 'Regular', lastVisit: 'Yesterday' },
  { id: 'CUS-1004', name: 'Rahul Kumar', phone: '9876543210', address: 'Boring Road, Patna', since: 'Jun 2026', visits: 44, avgPurchase: 540, monthlyPurchase: 5900, totalPurchases: 25200, repayments: 22500, outstanding: 2700, onTime: 0, late: 0, missed: 0, creditLimit: 8000, status: 'Regular', lastVisit: 'Yesterday' },
  { id: 'CUS-1005', name: 'Neha Verma', phone: '9877012345', address: 'Fraser Road, Patna', since: 'Jul 2026', visits: 37, avgPurchase: 480, monthlyPurchase: 5100, totalPurchases: 19800, repayments: 17400, outstanding: 2400, onTime: 0, late: 0, missed: 0, creditLimit: 7000, status: 'Regular', lastVisit: '2 days ago' },
  { id: 'CUS-1006', name: 'Mohammed Imran', phone: '9988776655', address: 'Phulwari Sharif, Patna', since: 'Aug 2026', visits: 32, avgPurchase: 420, monthlyPurchase: 4400, totalPurchases: 15200, repayments: 12300, outstanding: 2900, onTime: 0, late: 0, missed: 0, creditLimit: 6500, status: 'Watchlist', lastVisit: '3 days ago' },
]

const transactionSeed = [
  { id: 'TX-2001', customerId: 'CUS-1001', customer: 'Ananya Gupta', type: 'Credit Purchase', amount: 2400, date: '30 Dec 2026', time: '11:15 AM', status: 'Outstanding' },
  { id: 'TX-2002', customerId: 'CUS-1001', customer: 'Ananya Gupta', type: 'Repayment', amount: 2200, date: '28 Dec 2026', time: '4:30 PM', status: 'Collected', commitmentDate: '2026-12-28' },
  { id: 'TX-2003', customerId: 'CUS-1001', customer: 'Ananya Gupta', type: 'Credit Purchase', amount: 1800, date: '22 Nov 2026', time: '1:10 PM', status: 'Paid', commitmentDate: '2026-12-15' },
  { id: 'TX-2004', customerId: 'CUS-1001', customer: 'Ananya Gupta', type: 'Repayment', amount: 2000, date: '15 Nov 2026', time: '5:12 PM', status: 'Collected', commitmentDate: '2026-11-15' },
  { id: 'TX-2005', customerId: 'CUS-1001', customer: 'Ananya Gupta', type: 'Cash Purchase', amount: 950, date: '12 Oct 2026', time: '10:18 AM', status: 'Paid' },
  { id: 'TX-2006', customerId: 'CUS-1001', customer: 'Ananya Gupta', type: 'Repayment', amount: 2100, date: '8 Oct 2026', time: '9:55 AM', status: 'Collected', commitmentDate: '2026-10-08' },
  { id: 'TX-2007', customerId: 'CUS-1001', customer: 'Ananya Gupta', type: 'Credit Purchase', amount: 2200, date: '20 Sep 2026', time: '6:20 PM', status: 'Paid' },
  { id: 'TX-2008', customerId: 'CUS-1001', customer: 'Ananya Gupta', type: 'Repayment', amount: 1900, date: '12 Sep 2026', time: '5:12 PM', status: 'Collected', commitmentDate: '2026-09-12' },

  { id: 'TX-2101', customerId: 'CUS-1002', customer: 'Amit Sharma', type: 'Credit Purchase', amount: 2100, date: '30 Dec 2026', time: '10:42 AM', status: 'Outstanding' },
  { id: 'TX-2102', customerId: 'CUS-1002', customer: 'Amit Sharma', type: 'Repayment', amount: 1800, date: '27 Dec 2026', time: '4:10 PM', status: 'Collected', commitmentDate: '2026-12-27' },
  { id: 'TX-2103', customerId: 'CUS-1002', customer: 'Amit Sharma', type: 'Credit Purchase', amount: 1600, date: '24 Nov 2026', time: '1:45 PM', status: 'Paid' },
  { id: 'TX-2104', customerId: 'CUS-1002', customer: 'Amit Sharma', type: 'Repayment', amount: 1700, date: '16 Nov 2026', time: '5:25 PM', status: 'Collected', commitmentDate: '2026-11-16' },
  { id: 'TX-2105', customerId: 'CUS-1002', customer: 'Amit Sharma', type: 'Cash Purchase', amount: 850, date: '18 Oct 2026', time: '11:20 AM', status: 'Paid' },
  { id: 'TX-2106', customerId: 'CUS-1002', customer: 'Amit Sharma', type: 'Repayment', amount: 1600, date: '9 Oct 2026', time: '3:18 PM', status: 'Collected', commitmentDate: '2026-10-09' },
  { id: 'TX-2107', customerId: 'CUS-1002', customer: 'Amit Sharma', type: 'Credit Purchase', amount: 1500, date: '21 Sep 2026', time: '10:08 AM', status: 'Paid' },

  { id: 'TX-2201', customerId: 'CUS-1003', customer: 'Priya Singh', type: 'Credit Purchase', amount: 1800, date: '29 Dec 2026', time: '10:18 AM', status: 'Outstanding' },
  { id: 'TX-2202', customerId: 'CUS-1003', customer: 'Priya Singh', type: 'Repayment', amount: 1600, date: '26 Dec 2026', time: '4:35 PM', status: 'Collected', commitmentDate: '2026-12-26' },
  { id: 'TX-2203', customerId: 'CUS-1003', customer: 'Priya Singh', type: 'Credit Purchase', amount: 1400, date: '20 Nov 2026', time: '12:30 PM', status: 'Paid' },
  { id: 'TX-2204', customerId: 'CUS-1003', customer: 'Priya Singh', type: 'Repayment', amount: 1500, date: '14 Nov 2026', time: '6:10 PM', status: 'Collected', commitmentDate: '2026-11-14' },
  { id: 'TX-2205', customerId: 'CUS-1003', customer: 'Priya Singh', type: 'Cash Purchase', amount: 780, date: '16 Oct 2026', time: '10:44 AM', status: 'Paid' },
  { id: 'TX-2206', customerId: 'CUS-1003', customer: 'Priya Singh', type: 'Repayment', amount: 1400, date: '10 Oct 2026', time: '3:05 PM', status: 'Collected', commitmentDate: '2026-10-10' },
  { id: 'TX-2207', customerId: 'CUS-1003', customer: 'Priya Singh', type: 'Credit Purchase', amount: 1300, date: '18 Sep 2026', time: '9:50 AM', status: 'Paid' },

  { id: 'TX-2301', customerId: 'CUS-1004', customer: 'Rahul Kumar', type: 'Credit Purchase', amount: 1700, date: '30 Dec 2026', time: '9:55 AM', status: 'Outstanding' },
  { id: 'TX-2302', customerId: 'CUS-1004', customer: 'Rahul Kumar', type: 'Repayment', amount: 1500, date: '28 Dec 2026', time: '5:10 PM', status: 'Collected', commitmentDate: '2026-12-28' },
  { id: 'TX-2303', customerId: 'CUS-1004', customer: 'Rahul Kumar', type: 'Credit Purchase', amount: 1300, date: '23 Nov 2026', time: '11:32 AM', status: 'Paid' },
  { id: 'TX-2304', customerId: 'CUS-1004', customer: 'Rahul Kumar', type: 'Repayment', amount: 1400, date: '17 Nov 2026', time: '4:45 PM', status: 'Collected', commitmentDate: '2026-11-17' },
  { id: 'TX-2305', customerId: 'CUS-1004', customer: 'Rahul Kumar', type: 'Cash Purchase', amount: 700, date: '14 Oct 2026', time: '10:20 AM', status: 'Paid' },
  { id: 'TX-2306', customerId: 'CUS-1004', customer: 'Rahul Kumar', type: 'Repayment', amount: 1200, date: '11 Oct 2026', time: '2:30 PM', status: 'Collected', commitmentDate: '2026-10-11' },
  { id: 'TX-2307', customerId: 'CUS-1004', customer: 'Rahul Kumar', type: 'Credit Purchase', amount: 1200, date: '19 Sep 2026', time: '9:40 AM', status: 'Paid' },

  { id: 'TX-2401', customerId: 'CUS-1005', customer: 'Neha Verma', type: 'Credit Purchase', amount: 1500, date: '29 Dec 2026', time: '12:20 PM', status: 'Outstanding' },
  { id: 'TX-2402', customerId: 'CUS-1005', customer: 'Neha Verma', type: 'Repayment', amount: 1300, date: '24 Dec 2026', time: '4:15 PM', status: 'Collected', commitmentDate: '2026-12-24' },
  { id: 'TX-2403', customerId: 'CUS-1005', customer: 'Neha Verma', type: 'Credit Purchase', amount: 1200, date: '21 Nov 2026', time: '10:30 AM', status: 'Paid' },
  { id: 'TX-2404', customerId: 'CUS-1005', customer: 'Neha Verma', type: 'Repayment', amount: 1100, date: '15 Nov 2026', time: '5:40 PM', status: 'Collected', commitmentDate: '2026-11-15' },
  { id: 'TX-2405', customerId: 'CUS-1005', customer: 'Neha Verma', type: 'Cash Purchase', amount: 650, date: '12 Oct 2026', time: '11:10 AM', status: 'Paid' },
  { id: 'TX-2406', customerId: 'CUS-1005', customer: 'Neha Verma', type: 'Credit Purchase', amount: 1100, date: '17 Sep 2026', time: '9:25 AM', status: 'Paid' },

  { id: 'TX-2501', customerId: 'CUS-1006', customer: 'Mohammed Imran', type: 'Credit Purchase', amount: 1400, date: '30 Dec 2026', time: '6:20 PM', status: 'Outstanding' },
  { id: 'TX-2502', customerId: 'CUS-1006', customer: 'Mohammed Imran', type: 'Repayment', amount: 1000, date: '27 Dec 2026', time: '5:12 PM', status: 'Collected', commitmentDate: '2026-12-29' },
  { id: 'TX-2503', customerId: 'CUS-1006', customer: 'Mohammed Imran', type: 'Credit Purchase', amount: 1100, date: '22 Nov 2026', time: '1:10 PM', status: 'Paid' },
  { id: 'TX-2504', customerId: 'CUS-1006', customer: 'Mohammed Imran', type: 'Repayment', amount: 900, date: '18 Nov 2026', time: '4:30 PM', status: 'Collected', commitmentDate: '2026-11-20' },
  { id: 'TX-2505', customerId: 'CUS-1006', customer: 'Mohammed Imran', type: 'Cash Purchase', amount: 600, date: '15 Oct 2026', time: '10:18 AM', status: 'Paid' },
  { id: 'TX-2506', customerId: 'CUS-1006', customer: 'Mohammed Imran', type: 'Credit Purchase', amount: 1000, date: '16 Sep 2026', time: '9:55 AM', status: 'Paid' },
]

const onboardingStatusKey = 'udhaarsaathiOnboardingStatus'
const seedVersionKey = 'udhaarsaathiSeedVersion'
const seedVersion = 'good-customers-v1'

const productTourSteps = [
  {
    target: 'dashboard-overview',
    title: 'Your dashboard',
    description: 'Start with your customer count, outstanding udhaar, and repayments collected. The credit assessment and rule-based insights below summarize customer credit positions.',
  },
  {
    target: 'customers-overview',
    title: 'Manage customers',
    description: 'Add customers with this button. In the final tour step, we’ll open a customer profile to show its credit history, transactions, and recommendation.',
  },
  {
    target: 'transaction-entry',
    title: 'Record transactions',
    description: 'Log purchases and repayments. For repayments, add a payment commitment date to make timeliness measurable in the local credit assessment.',
  },
  {
    target: 'credit-assessment',
    title: 'Credit assessment',
    description: 'Review the local rule-based score, risk level, and recommended additional credit calculated from recorded purchase and repayment behaviour. No AI service is used.',
  },
  {
    target: 'customer-profile',
    title: 'Customer profile',
    description: 'See an individual customer’s outstanding balance, transaction history, credit score, risk level, and recommendation in one place.',
  },
]

function shouldShowWelcome() {
  try {
    const status = localStorage.getItem(onboardingStatusKey)
    return status !== 'completed' && status !== 'skipped'
  } catch {
    return false
  }
}

function loadSeededData(storageKey, seed) {
  try {
    const storedVersion = localStorage.getItem(seedVersionKey)
    if (storedVersion !== seedVersion) return seed
    const stored = JSON.parse(localStorage.getItem(storageKey))
    if (!Array.isArray(stored)) return seed
    return stored
  } catch {
    return seed
  }
}

function downloadFile(filename, contents, type) {
  const file = new Blob([contents], { type })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

const Icon = ({ name, size = 18 }) => {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    swap: <><path d="M7 7h11l-3-3M17 17H6l3 3"/><path d="M18 7l3 3-3 3M6 17l-3-3 3-3"/></>,
    spark: <><path d="m12 3-1.5 4.5L6 9l4.5 1.5L12 15l1.5-4.5L18 9l-4.5-1.5Z"/><path d="m5 16-.7 2.3L2 19l2.3.7L5 22l.7-2.3L8 19l-2.3-.7Z"/></>,
    report: <><path d="M3 3v18h18"/><path d="m7 16 4-4 3 3 5-7"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.42 1.42-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.55V20h-2v-.49A1.7 1.7 0 0 0 12.3 18a1.7 1.7 0 0 0-1.88.34l-.06.06-1.42-1.42.06-.06A1.7 1.7 0 0 0 9.34 15a1.7 1.7 0 0 0-1.55-1.03H7v-2h.79A1.7 1.7 0 0 0 9.34 10.9a1.7 1.7 0 0 0-.34-1.88l-.06-.06L10.36 7.54l.06.06A1.7 1.7 0 0 0 12.3 7.94 1.7 1.7 0 0 0 13.41 6.4V6h2v.49a1.7 1.7 0 0 0 1.03 1.55A1.7 1.7 0 0 0 18.32 7.7l.06-.06 1.42 1.42-.06.06a1.7 1.7 0 0 0-.34 1.88A1.7 1.7 0 0 0 20.95 12H21v2h-.49A1.7 1.7 0 0 0 19.4 15Z"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    wallet: <><path d="M20 7V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v10H5a3 3 0 0 1-3-3V6"/><path d="M16 13h4"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function App() {
  const [active, setActive] = useState('Dashboard')
  const [customers, setCustomers] = useState(() => loadSeededData('udhaarCustomers', customersSeed))
  const [transactions, setTransactions] = useState(() => loadSeededData('udhaarTransactions', transactionSeed))
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(customers.find(customer => customer.id === 'CUS-1001')?.id || customers[0]?.id || '')
  const [policy, setPolicy] = useState(() => {
    try {
      return { limit: 5000, overdue: 'Review', lowData: 'Insufficient data', ...JSON.parse(localStorage.getItem('udhaarPolicy') || '{}') }
    } catch {
      return { limit: 5000, overdue: 'Review', lowData: 'Insufficient data' }
    }
  })
  const [customerDialog, setCustomerDialog] = useState(null)
  const [profileId, setProfileId] = useState(null)
  const [toast, setToast] = useState('')
  const [showWelcome, setShowWelcome] = useState(shouldShowWelcome)
  const [tourStep, setTourStep] = useState(null)
  const [tourGeometry, setTourGeometry] = useState(null)

  const nav = [
    ['Dashboard', 'grid'], ['Customers', 'users'], ['Transactions', 'swap'],
    ['Credit Assessment', 'spark'], ['Reports', 'report'], ['Settings', 'settings'],
  ]

  useEffect(() => {
    if (localStorage.getItem(seedVersionKey) === seedVersion) return
    localStorage.setItem('udhaarCustomers', JSON.stringify(customersSeed))
    localStorage.setItem('udhaarTransactions', JSON.stringify(transactionSeed))
    localStorage.setItem(seedVersionKey, seedVersion)
  }, [])

  useEffect(() => {
    if (tourStep === null) return undefined

    const step = productTourSteps[tourStep]
    const target = document.querySelector(`[data-tour="${step.target}"]`)
    let frameId
    const updateGeometry = () => {
      if (!target?.isConnected) {
        setTourGeometry(null)
        return
      }
      const rect = target.getBoundingClientRect()
      if (!rect.width || !rect.height) {
        setTourGeometry(null)
        return
      }

      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const left = Math.max(8, Math.min(rect.left - 8, viewportWidth - 16))
      const top = Math.max(8, Math.min(rect.top - 8, viewportHeight - 16))
      const width = Math.min(rect.width + 16, viewportWidth - left - 8)
      const height = Math.min(rect.height + 16, viewportHeight - top - 8)
      const tooltipWidth = Math.min(360, viewportWidth - 32)
      const tooltipHeight = Math.min(300, viewportHeight - 32)
      let tooltipTop

      if (viewportHeight - (top + height) >= tooltipHeight + 24) {
        tooltipTop = top + height + 16
      } else if (top >= tooltipHeight + 24) {
        tooltipTop = top - tooltipHeight - 16
      } else {
        tooltipTop = Math.max(16, (viewportHeight - tooltipHeight) / 2)
      }

      const tooltipLeft = Math.max(16, Math.min(
        left + width / 2 - tooltipWidth / 2,
        viewportWidth - tooltipWidth - 16,
      ))
      setTourGeometry({
        highlight: { top, left, width, height },
        viewport: { width: viewportWidth, height: viewportHeight },
        tooltip: { top: tooltipTop, left: tooltipLeft, width: tooltipWidth },
      })
    }

    target?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
    frameId = window.requestAnimationFrame(updateGeometry)
    window.addEventListener('resize', updateGeometry)
    window.addEventListener('scroll', updateGeometry, true)
    return () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', updateGeometry)
      window.removeEventListener('scroll', updateGeometry, true)
    }
  }, [tourStep, active, profileId, customers.length])

  useEffect(() => {
    if (tourStep === null) return undefined
    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        localStorage.setItem(onboardingStatusKey, 'skipped')
        setTourStep(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [tourStep])

  const startTour = () => {
    localStorage.setItem(onboardingStatusKey, 'in-progress')
    setShowWelcome(false)
    setTourGeometry(null)
    setCustomerDialog(null)
    setProfileId(null)
    setActive('Dashboard')
    setTourStep(0)
  }

  const skipTour = () => {
    localStorage.setItem(onboardingStatusKey, 'skipped')
    setTourStep(null)
    setShowWelcome(false)
  }

  const finishTour = () => {
    localStorage.setItem(onboardingStatusKey, 'completed')
    setTourStep(null)
  }

  const moveTour = nextStep => {
    const destinations = ['Dashboard', 'Customers', 'Transactions', 'Credit Assessment', 'Customers']
    setTourGeometry(null)
    setCustomerDialog(null)
    setProfileId(nextStep === 4 ? customers[0]?.id || null : null)
    setActive(destinations[nextStep])
    setTourStep(nextStep)
  }

  const openCustomerDialog = customer => {
    if (tourStep !== null) {
      localStorage.setItem(onboardingStatusKey, 'skipped')
      setTourStep(null)
      setTourGeometry(null)
    }
    setCustomerDialog(customer)
  }

  const showToast = (message) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  const addTransaction = (tx) => {
    const customer = customers.find(item => item.id === tx.customerId)
    if (!customer) {
      showToast('Select a valid customer')
      return
    }
    if (tx.type === 'Credit Purchase' && customer.outstanding + tx.amount > customer.creditLimit) {
      showToast('This purchase would exceed the customer credit limit')
      return
    }
    if (tx.type === 'Repayment' && tx.amount > customer.outstanding) {
      showToast('Repayment cannot exceed the outstanding balance')
      return
    }
    const transaction = { id: `TX-${1050 + transactions.length}`, date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), time: 'Just now', status: tx.type === 'Repayment' ? 'Collected' : tx.payment === 'Udhaar' ? 'Outstanding' : 'Paid', ...tx }
    const next = [transaction, ...transactions]
    setTransactions(next)
    localStorage.setItem('udhaarTransactions', JSON.stringify(next))
    const updatedCustomers = customers.map(item => {
      if (item.id !== tx.customerId) return item
      if (tx.type === 'Repayment') return {
        ...item,
        outstanding: item.outstanding - tx.amount,
        repayments: item.repayments + tx.amount,
      }
      return { ...item, outstanding: item.outstanding + (tx.payment === 'Udhaar' ? tx.amount : 0), totalPurchases: item.totalPurchases + tx.amount, monthlyPurchase: item.monthlyPurchase + tx.amount, visits: item.visits + 1, lastVisit: 'Today' }
    })
    setCustomers(updatedCustomers)
    localStorage.setItem('udhaarCustomers', JSON.stringify(updatedCustomers))
    showToast('Transaction saved successfully')
  }

  const updatePaymentCommitment = (transactionId, commitmentDate) => {
    const transaction = transactions.find(item => item.id === transactionId)
    if (!transaction || transaction.type !== 'Repayment') return
    const updatedTransaction = { ...transaction, commitmentDate }
    const updatedTransactions = transactions.map(item => item.id === transactionId ? updatedTransaction : item)
    setTransactions(updatedTransactions)
    localStorage.setItem('udhaarTransactions', JSON.stringify(updatedTransactions))
  }

  const saveCustomer = (data) => {
    const isEditing = Boolean(customerDialog?.id)
    const next = isEditing
      ? customers.map(customer => customer.id === customerDialog.id ? { ...customer, ...data } : customer)
      : [{ id: `CUS-${1001 + customers.length}`, ...data, since: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }), visits: 0, avgPurchase: 0, monthlyPurchase: 0, totalPurchases: 0, repayments: 0, outstanding: 0, onTime: 0, late: 0, missed: 0, creditLimit: 1000, status: 'New', lastVisit: '—' }, ...customers]
    setCustomers(next)
    localStorage.setItem('udhaarCustomers', JSON.stringify(next))
    setCustomerDialog(null)
    showToast(isEditing ? 'Customer details updated' : 'Customer added successfully')
  }

  const downloadBackup = () => {
    downloadFile('udhaar-saathi-backup.json', JSON.stringify({ customers, transactions, policy }, null, 2), 'application/json')
    showToast('Backup downloaded')
  }

  const resetDemoData = () => {
    if (!window.confirm('Remove the current customer and transaction data, then restore the improved demo records?')) return
    localStorage.setItem('udhaarCustomers', JSON.stringify(customersSeed))
    localStorage.setItem('udhaarTransactions', JSON.stringify(transactionSeed))
    localStorage.setItem(seedVersionKey, seedVersion)
    localStorage.removeItem('udhaarPolicy')
    setCustomers(customersSeed)
    setTransactions(transactionSeed)
    setSelectedId(customersSeed[0].id)
    setPolicy({ limit: 5000, overdue: 'Review', lowData: 'Insufficient data' })
    showToast('Demo data reset')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Icon name="wallet" size={21}/></div>
          <div><strong>UdhaarSaathi</strong><span>Smarter shop credit</span></div>
        </div>
        <nav>
          {nav.map(([label, icon]) => (
            <button key={label} className={active === label ? 'nav-item active' : 'nav-item'} onClick={() => setActive(label)}>
              <Icon name={icon}/><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="shop-card">
          <div className="shop-avatar">SS</div>
          <div><strong>Sharma Store</strong><span>Main Branch</span></div>
          <button aria-label="Shop menu">•••</button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">Wednesday, 30 December 2026</p>
            <h1>{active}</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications"><Icon name="bell"/></button>
            <button className="primary-button" onClick={() => setActive('Transactions')}><Icon name="plus" size={17}/> New transaction</button>
          </div>
        </header>

        {active === 'Dashboard' && <Dashboard customers={customers} transactions={transactions} policy={policy} selectedId={selectedId} setSelectedId={setSelectedId} setActive={setActive}/>}
        {active === 'Customers' && <Customers customers={customers} search={search} setSearch={setSearch} setCustomerDialog={openCustomerDialog} setProfileId={setProfileId}/>}
        {active === 'Transactions' && <Transactions customers={customers} transactions={transactions} addTransaction={addTransaction} showToast={showToast}/>}
        {active === 'Credit Assessment' && <Advisor customers={customers} transactions={transactions} policy={policy} selectedId={selectedId} setSelectedId={setSelectedId}/>}
        {active === 'Reports' && <Reports customers={customers} transactions={transactions}/>}
        {active === 'Settings' && <Settings policy={policy} setPolicy={setPolicy} showToast={showToast} downloadBackup={downloadBackup} resetDemoData={resetDemoData} onRestartTour={startTour}/>}
      </main>
      {customerDialog && <CustomerDialog customer={customerDialog.id ? customers.find(customer => customer.id === customerDialog.id) : null} onClose={() => setCustomerDialog(null)} onSave={saveCustomer}/>}
      {profileId && <CustomerProfile
        customer={customers.find(customer => customer.id === profileId)}
        assessment={assessCredit(customers.find(customer => customer.id === profileId), transactions, policy)}
        transactions={transactions.filter(tx => tx.customerId === profileId || (!tx.customerId && tx.customer === customers.find(customer => customer.id === profileId)?.name))}
        onUpdateCommitment={updatePaymentCommitment}
        onClose={() => setProfileId(null)}
        onEdit={() => { setCustomerDialog({ id: profileId }); setProfileId(null) }}
        onAdvisor={() => { setSelectedId(profileId); setProfileId(null); setActive('Credit Assessment') }}
      />}
      {toast && <div className="toast"><Icon name="check"/> {toast}</div>}
      {showWelcome && <WelcomeScreen onStart={startTour} onSkip={skipTour}/>}
      {tourStep !== null && <ProductTour
        step={tourStep}
        geometry={tourGeometry}
        hasCustomers={customers.length > 0}
        onPrevious={() => moveTour(Math.max(0, tourStep - 1))}
        onNext={() => tourStep === productTourSteps.length - 1 ? finishTour() : moveTour(tourStep + 1)}
        onSkip={skipTour}
      />}
    </div>
  )
}

function WelcomeScreen({ onStart, onSkip }) {
  return (
    <div className="welcome-backdrop">
      <section className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
        <div className="welcome-mark"><Icon name="wallet" size={30}/></div>
        <p className="welcome-kicker">SHOP CREDIT, MADE CLEAR</p>
        <h2 id="welcome-title">Welcome to UdhaarSaathi!</h2>
        <p className="welcome-copy">Let&apos;s take a quick tour to help you manage customer credit smarter.</p>
        <div className="welcome-actions">
          <button className="primary-button" onClick={onStart} autoFocus>Start Tour</button>
          <button className="secondary-button" onClick={onSkip}>Skip for Now</button>
        </div>
      </section>
    </div>
  )
}

function ProductTour({ step, geometry, hasCustomers, onPrevious, onNext, onSkip }) {
  const item = productTourSteps[step]
  const highlight = geometry?.highlight
  const top = highlight?.top ?? 0
  const left = highlight?.left ?? 0
  const width = highlight?.width ?? geometry?.viewport.width ?? window.innerWidth
  const height = highlight?.height ?? geometry?.viewport.height ?? window.innerHeight
  const tooltipStyle = geometry?.tooltip
    ? { top: geometry.tooltip.top, left: geometry.tooltip.left, width: geometry.tooltip.width }
    : { top: '50%', left: '50%', width: 'min(360px, calc(100vw - 32px))', transform: 'translate(-50%, -50%)' }
  const description = step === 4 && !hasCustomers
    ? 'No customer profile is available yet. Add a customer first; then open their profile to review balances, transaction history, and credit recommendations.'
    : item.description

  return (
    <div className="product-tour" aria-label="Product tour">
      {highlight
        ? <>
          <div className="tour-scrim" style={{ top: 0, left: 0, width: '100%', height: top }}/>
          <div className="tour-scrim" style={{ top, left: 0, width: left, height }}/>
          <div className="tour-scrim" style={{ top, left: left + width, width: Math.max(0, window.innerWidth - left - width), height }}/>
          <div className="tour-scrim" style={{ top: top + height, left: 0, width: '100%', height: Math.max(0, window.innerHeight - top - height) }}/>
          <div className="tour-highlight" style={{ top, left, width, height }}/>
        </>
        : <div className="tour-scrim tour-scrim-full"/>}
      <section className="tour-tooltip" style={tooltipStyle} role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-description">
        <div className="tour-progress-row"><span>Step {step + 1} of {productTourSteps.length}</span><button className="tour-close" onClick={onSkip} aria-label="Skip product tour">×</button></div>
        <div className="tour-progress" aria-hidden="true">{productTourSteps.map((tourItem, index) => <span className={index <= step ? 'complete' : ''} key={tourItem.target}/>)}</div>
        <h2 id="tour-title">{item.title}</h2>
        <p id="tour-description">{description}</p>
        <div className="tour-controls">
          <button className="tour-skip" onClick={onSkip}>Skip Tour</button>
          <div>
            <button className="secondary-button" onClick={onPrevious} disabled={step === 0}>Previous</button>
            <button className="primary-button" onClick={onNext}>{step === productTourSteps.length - 1 ? 'Finish' : 'Next'}</button>
          </div>
        </div>
      </section>
    </div>
  )
}

function Dashboard({ customers, transactions, policy, selectedId, setSelectedId, setActive }) {
  const outstanding = customers.reduce((sum, c) => sum + c.outstanding, 0)
  const repayments = transactions
    .filter(transaction => transaction.type === 'Repayment')
    .reduce((sum, transaction) => sum + (Number(transaction.amount) || 0), 0)
  return (
    <div className="content">
      <div className="dashboard-intro">
        <div>
          <p className="dashboard-kicker">YOUR SHOP CREDIT WORKSPACE</p>
          <h2>Make a clearer udhaar decision.</h2>
          <p>Choose a customer and amount. We’ll explain the recommendation in simple terms.</p>
        </div>
        <button className="secondary-action" onClick={() => setActive('Customers')}><Icon name="users" size={16}/> Browse customers</button>
      </div>
      <div className="dashboard-stats" data-tour="dashboard-overview">
        <div className="dashboard-stat"><span>Customers</span><strong>{customers.length}</strong></div>
        <div className="dashboard-stat"><span>Total outstanding</span><strong>₹{outstanding.toLocaleString('en-IN')}</strong></div>
        <div className="dashboard-stat"><span>Repayments collected</span><strong>₹{repayments.toLocaleString('en-IN')}</strong></div>
      </div>
      <Advisor customers={customers} transactions={transactions} policy={policy} selectedId={selectedId} setSelectedId={setSelectedId} embedded/>
    </div>
  )
}

function StatCard({ label, value, note, tone, icon }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon name={icon}/></div><div><p>{label}</p><h3>{value}</h3><span className={tone === 'green' ? 'positive' : ''}>{note}</span></div></div>
}

function Customers({ customers, search, setSearch, setCustomerDialog, setProfileId }) {
  const filtered = customers.filter(c => `${c.name} ${c.phone}`.toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="content">
      <div className="toolbar" data-tour="customers-overview">
        <div className="search-box"><Icon name="search"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customer by name or mobile"/></div>
        <button className="primary-button" onClick={() => setCustomerDialog({})}><Icon name="plus" size={17}/> Add customer</button>
      </div>
      <div className="customer-grid">
        {filtered.map(c => (
          <button className="customer-card" key={c.id} onClick={() => setProfileId(c.id)}>
            <div className="customer-card-head">
              <div className="avatar large">{c.name.split(' ').map(n => n[0]).join('')}</div>
              <div><h3>{c.name}</h3><p>{c.phone}</p></div>
              <span className={`status-dot ${c.status === 'Watchlist' ? 'watch' : c.status === 'New' ? 'new' : ''}`}>{c.status}</span>
            </div>
            <div className="customer-metrics">
              <div><span>Outstanding</span><strong>₹{c.outstanding.toLocaleString('en-IN')}</strong></div>
              <div><span>Total purchases</span><strong>₹{c.totalPurchases.toLocaleString('en-IN')}</strong></div>
              <div><span>Shop visits</span><strong>{c.visits}</strong></div>
            </div>
            <div className="customer-foot"><span>Credit limit <strong>₹{c.creditLimit.toLocaleString('en-IN')}</strong></span><Icon name="arrow" size={16}/></div>
          </button>
        ))}
      </div>
    </div>
  )
}

function CustomerDialog({ customer, onClose, onSave }) {
  const [name, setName] = useState(customer?.name || '')
  const [phone, setPhone] = useState(customer?.phone || '')
  const [address, setAddress] = useState(customer?.address || '')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim() || !phone.trim()) {
      setError('Name and mobile number are required.')
      return
    }
    if (!/^[+\d\s()-]{8,18}$/.test(phone.trim())) {
      setError('Enter a valid phone number.')
      return
    }
    onSave({ name: name.trim(), phone: phone.trim(), address: address.trim() })
  }

  return (
    <div className="dialog-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="customer-dialog-title">
        <div className="panel-header"><div><h2 id="customer-dialog-title">{customer ? 'Edit customer' : 'Add customer'}</h2><p>Customer contact information</p></div><button className="dialog-close" onClick={onClose} aria-label="Close">×</button></div>
        <form className="customer-form" onSubmit={submit}>
          <label>Full name<input autoFocus value={name} onChange={event => setName(event.target.value)} maxLength={80} required /></label>
          <label>Mobile number<input type="tel" value={phone} onChange={event => setPhone(event.target.value)} maxLength={18} required /></label>
          <label>Address<input value={address} onChange={event => setAddress(event.target.value)} maxLength={160} /></label>
          {error && <p className="advisor-error" role="alert">{error}</p>}
          <div className="dialog-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">{customer ? 'Save changes' : 'Add customer'}</button></div>
        </form>
      </section>
    </div>
  )
}

function CustomerProfile({ customer, assessment, transactions, onUpdateCommitment, onClose, onEdit, onAdvisor }) {
  if (!customer) return null
  return (
    <div className="dialog-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <section className="dialog-card profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <div className="panel-header"><div><h2 id="profile-title">Customer profile</h2><p>{customer.id} · Customer since {customer.since}</p></div><button className="dialog-close" onClick={onClose} aria-label="Close">×</button></div>
        <div className="profile-content">
          <div className="profile-person"><div className="avatar large">{customer.name.split(' ').map(part => part[0]).join('')}</div><div><h3>{customer.name}</h3><p>{customer.phone}</p><p>{customer.address || 'Address not provided'}</p></div><span className="status-dot">{customer.status}</span></div>
          <div className="profile-metrics" data-tour="customer-profile">
            <div><span>Credit score</span><strong>{assessment.available ? `${assessment.score} / 100` : 'Insufficient Data'}</strong></div>
            <div><span>Risk level</span><strong><span className={`risk-badge ${assessment.riskClass}`}>{assessment.riskLevel}</span></strong></div>
            <div><span>Outstanding</span><strong>₹{customer.outstanding.toLocaleString('en-IN')}</strong></div>
            <div><span>Credit limit</span><strong>₹{customer.creditLimit.toLocaleString('en-IN')}</strong></div>
            <div><span>Total purchases</span><strong>₹{customer.totalPurchases.toLocaleString('en-IN')}</strong></div>
            <div><span>Repayments</span><strong>₹{customer.repayments.toLocaleString('en-IN')}</strong></div>
            <div><span>Recommended additional credit</span><strong>{assessment.available ? `₹${assessment.additionalCredit.toLocaleString('en-IN')}` : 'Insufficient Data'}</strong></div>
          </div>
          <h3 className="profile-section-title">Credit assessment details</h3>
          {!assessment.available && <p className="form-hint">{assessment.insufficientReasons.join(' ')}</p>}
          {assessment.available && <div className="assessment-breakdown">{assessment.components.map(component => <div key={component.key}><span>{component.label} <small>{Math.round(component.weight * 100)}%</small></span><strong>{component.score}</strong></div>)}</div>}
          <ul className="profile-insights">{assessment.insights.map(insight => <li key={insight}>{insight}</li>)}</ul>
          <h3 className="profile-section-title">Recent transactions</h3>
          {transactions.length ? <div className="profile-transactions">{transactions.slice(0, 8).map(tx => <div key={tx.id}><span>{tx.type}<small>{tx.date}</small></span><strong>₹{tx.amount.toLocaleString('en-IN')}</strong>{tx.type === 'Repayment' && <label className="commitment-field">Committed by<input type="date" value={tx.commitmentDate || ''} onChange={event => onUpdateCommitment(tx.id, event.target.value)}/></label>}</div>)}</div> : <p className="form-hint">No transactions recorded yet.</p>}
          <div className="dialog-actions"><button className="secondary-button" onClick={onEdit}>Edit customer</button><button className="primary-button" onClick={onAdvisor}>Open credit advisor</button></div>
        </div>
      </section>
    </div>
  )
}

function Transactions({ customers, transactions, addTransaction, showToast }) {
  const [customerId, setCustomerId] = useState(customers[0]?.id || '')
  const [type, setType] = useState('Purchase')
  const [amount, setAmount] = useState('')
  const [payment, setPayment] = useState('Udhaar')
  const [commitmentDate, setCommitmentDate] = useState('')
  const exportTransactions = () => {
    const fields = ['id', 'customer', 'type', 'amount', 'date', 'time', 'status', 'commitmentDate']
    const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`
    const rows = [fields, ...transactions.map(tx => fields.map(field => tx[field]))]
    downloadFile('udhaar-saathi-transactions.csv', rows.map(row => row.map(quote).join(',')).join('\r\n'), 'text/csv;charset=utf-8')
  }
  const submit = (e) => {
    e.preventDefault()
    const customer = customers.find(item => item.id === customerId)
    if (!customer) {
      showToast('Add a customer before recording a transaction')
      return
    }
    if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      showToast('Enter an amount greater than zero')
      return
    }
    if (type === 'Repayment' && Number(amount) > customer.outstanding) {
      showToast('Repayment cannot exceed the outstanding balance')
      return
    }
    if (type === 'Purchase' && payment === 'Udhaar' && customer.outstanding + Number(amount) > customer.creditLimit) {
      showToast('This purchase would exceed the customer credit limit')
      return
    }
    addTransaction({
      customerId,
      customer: customer.name,
      type: type === 'Repayment' ? 'Repayment' : payment === 'Udhaar' ? 'Credit Purchase' : 'Cash Purchase',
      amount: Number(amount),
      payment,
      ...(type === 'Repayment' && commitmentDate ? { commitmentDate } : {}),
    })
    setAmount('')
    setCommitmentDate('')
  }
  return (
    <div className="content two-column">
      <section className="panel transaction-list">
        <div className="panel-header"><div><h2>Transaction history</h2><p>{transactions.length} recorded transactions</p></div><button onClick={exportTransactions}>Export CSV</button></div>
        <div className="table transaction-table">
          <div className="table-head"><span>Customer</span><span>Type</span><span>Amount</span><span>Status</span></div>
          {transactions.map(tx => <div className="table-row" key={tx.id}><span><div className="mini-avatar">{tx.customer.split(' ').map(n => n[0]).join('')}</div><strong>{tx.customer}</strong></span><span>{tx.type}</span><span className="amount">₹{tx.amount.toLocaleString('en-IN')}</span><span><b className={`status ${tx.status === 'Collected' ? 'collected' : tx.status === 'Paid' ? 'paid' : 'outstanding'}`}>{tx.status}</b></span></div>)}
        </div>
      </section>
      <section className="panel quick-entry" data-tour="transaction-entry">
        <div className="panel-header"><div><h2>Quick transaction</h2><p>Record a purchase or repayment</p></div></div>
        <form onSubmit={submit}>
          <label>Customer<select value={customerId} onChange={e => setCustomerId(e.target.value)}>{customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label>Transaction type<div className="segmented"><button type="button" className={type === 'Purchase' ? 'selected' : ''} onClick={() => { setType('Purchase'); setCommitmentDate('') }}>Purchase</button><button type="button" className={type === 'Repayment' ? 'selected' : ''} onClick={() => setType('Repayment')}>Repayment</button></div></label>
          <label>Amount<div className="amount-input"><span>₹</span><input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0"/></div></label>
          {type === 'Repayment' && <label>Payment commitment date (optional)<input className="date-input" type="date" value={commitmentDate} onChange={event => setCommitmentDate(event.target.value)}/></label>}
          {type === 'Purchase' && <label>Payment type<div className="segmented three"><button type="button" className={payment === 'Paid' ? 'selected' : ''} onClick={() => setPayment('Paid')}>Paid</button><button type="button" className={payment === 'UPI' ? 'selected' : ''} onClick={() => setPayment('UPI')}>UPI</button><button type="button" className={payment === 'Udhaar' ? 'selected' : ''} onClick={() => setPayment('Udhaar')}>Udhaar</button></div></label>}
          {type === 'Purchase' && payment === 'Udhaar' && amount && <div className="calculation"><span>New outstanding / limit</span><strong>₹{(Number(customers.find(c => c.id === customerId)?.outstanding || 0) + Number(amount)).toLocaleString('en-IN')} / ₹{(customers.find(c => c.id === customerId)?.creditLimit || 0).toLocaleString('en-IN')}</strong></div>}
          {type === 'Repayment' && <p className="form-hint">Outstanding: ₹{(customers.find(c => c.id === customerId)?.outstanding || 0).toLocaleString('en-IN')}</p>}
          <button className="primary-button save-button" type="submit" disabled={!customers.length}>Save transaction</button>
        </form>
      </section>
    </div>
  )
}

function CustomerPicker({ customers, selectedId, setSelectedId, inputId }) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const selectedCustomer = customers.find(customer => customer.id === selectedId)
  const normalizedQuery = query.trim().toLowerCase()
  const matchingCustomers = customers.filter(customer =>
    `${customer.name} ${customer.phone}`.toLowerCase().includes(normalizedQuery),
  )

  const chooseCustomer = customer => {
    setSelectedId(customer.id)
    setQuery('')
    setIsOpen(false)
    setActiveIndex(0)
  }

  const handleKeyDown = event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex(index => Math.min(index + 1, matchingCustomers.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex(index => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && isOpen && matchingCustomers.length) {
      event.preventDefault()
      chooseCustomer(matchingCustomers[activeIndex] || matchingCustomers[0])
    } else if (event.key === 'Escape' && isOpen) {
      setIsOpen(false)
      setQuery('')
      event.currentTarget.blur()
    }
  }

  return (
    <div className="customer-picker" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
    }}>
      <div className="search-box">
        <Icon name="search"/>
        <input
          id={inputId}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={isOpen ? `${inputId}-options` : undefined}
          aria-activedescendant={isOpen && matchingCustomers[activeIndex] ? `${inputId}-option-${matchingCustomers[activeIndex].id}` : undefined}
          autoComplete="off"
          placeholder="Search by name or mobile"
          value={isOpen ? query : selectedCustomer?.name || ''}
          onFocus={() => { setQuery(''); setIsOpen(true); setActiveIndex(-1) }}
          onChange={event => { setQuery(event.target.value); setIsOpen(true); setActiveIndex(-1) }}
          onKeyDown={handleKeyDown}
        />
      </div>
      {isOpen && <div className="customer-picker-options" id={`${inputId}-options`} role="listbox">
        {matchingCustomers.length
          ? matchingCustomers.map((customer, index) => (
            <button
              type="button"
              role="option"
              id={`${inputId}-option-${customer.id}`}
              aria-selected={selectedId === customer.id}
              className={`customer-picker-option${index === activeIndex ? ' active' : ''}`}
              key={customer.id}
              onMouseDown={event => event.preventDefault()}
              onClick={() => chooseCustomer(customer)}
            >
              <span><strong>{customer.name}</strong><small>{customer.phone}</small></span>
              {selectedId === customer.id && <small className="customer-picker-selected">Selected</small>}
            </button>
          ))
          : <p className="customer-picker-empty">No customers found</p>}
      </div>}
    </div>
  )
}

function Advisor({ customers, transactions, policy, selectedId, setSelectedId, embedded = false }) {
  const [requested, setRequested] = useState(2000)
  const customer = customers.find(c => c.id === selectedId) || customers[0]
  if (!customer) return <div className="content"><section className="panel empty-state"><h2>No customer data yet</h2><p>Add a customer before requesting a credit assessment.</p></section></div>
  const assessment = assessCredit(customer, transactions, policy)
  const within = assessment.available && requested > 0 && requested <= assessment.additionalCredit
  const decision = !assessment.available || assessment.policyReview
    ? 'review'
    : within
      ? 'eligible'
      : 'not-eligible'
  const decisionTitle = !assessment.available
    ? 'Insufficient Data'
    : assessment.policyReview
      ? 'Manual review needed'
      : within
        ? `Within recommended amount: ₹${Number(requested).toLocaleString('en-IN')}`
        : `Not recommended for ₹${Number(requested).toLocaleString('en-IN')}`
  const decisionReason = !assessment.available
    ? `${policy.lowData === 'Manual review' ? 'Manual review is required. ' : ''}${assessment.insufficientReasons.join(' ')}`
    : assessment.policyReview
      ? 'Shop policy requires manual review because late or missed payments are recorded.'
      : assessment.additionalCredit === 0
        ? 'No additional credit is recommended under the recorded payment behaviour, outstanding balance, and shop policy.'
        : within
          ? `This request is within the calculated maximum of ₹${assessment.additionalCredit.toLocaleString('en-IN')}.`
          : `The calculated maximum additional credit is ₹${assessment.additionalCredit.toLocaleString('en-IN')}.`

  return (
    <div className={`content advisor-layout${embedded ? ' advisor-embedded' : ''}`}>
      <section className="advisor-main">
        <div className="advisor-search">
          <label className="customer-picker-label" htmlFor={`advisor-customer-${embedded ? 'dashboard' : 'page'}`}>Select customer</label>
          <CustomerPicker
            customers={customers}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            inputId={`advisor-customer-${embedded ? 'dashboard' : 'page'}`}
          />
        </div>
        <div className="customer-summary">
          <div className="summary-person"><div className="avatar large">{customer.name.split(' ').map(n => n[0]).join('')}</div><div><span>Customer since {customer.since}</span><h2>{customer.name}</h2><p><b className="regular-dot"/>{customer.status} customer</p></div></div>
          <div className="summary-stats"><div><span>Outstanding</span><strong>₹{assessment.outstanding.toLocaleString('en-IN')}</strong></div><div><span>Paid on time</span><strong>{assessment.onTimePayments}</strong></div><div><span>Late / missed</span><strong>{assessment.delayedPayments}</strong></div></div>
        </div>
        <div className="recommendation-card" data-tour="credit-assessment">
          <div className="recommendation-head"><div className="spark-box"><Icon name="spark" size={22}/></div><div><span>RULE-BASED CREDIT CHECK</span><h2>Customer credit assessment</h2></div><span className={`risk-badge ${assessment.riskClass}`}>{assessment.riskLevel}</span></div>
          <div className="recommendation-body">
            <div className="credit-result"><p>Recommended additional credit</p><h2>{assessment.available ? `₹${assessment.additionalCredit.toLocaleString('en-IN')}` : 'Insufficient Data'}</h2><span>{assessment.available ? 'Calculated from recorded purchases, repayments, risk score, and shop policy' : assessment.insufficientReasons[0]}</span></div>
            <div className="request-box"><label>How much credit are you considering?<div className="amount-input"><span>₹</span><input type="number" min="0" step="100" value={requested} onChange={event => setRequested(Number(event.target.value))}/></div></label><span className={`request-status ${within ? 'within' : 'review'}`}><Icon name={within ? 'check' : 'clock'} size={15}/>{!assessment.available ? 'Insufficient transaction history' : within ? 'Within recommendation' : 'Above recommendation'}</span></div>
          </div>
          <div className="advisor-chat">
            <p className="privacy-note">All scoring runs locally in this browser using recorded customer transactions and shop policy. No customer data is sent to an external AI service. This is decision support; review the underlying records before deciding.</p>
            <section className={`assessment-outcome ${decision}`} aria-live="polite"><div className="outcome-icon"><Icon name={decision === 'eligible' ? 'check' : 'clock'} size={23}/></div><div><span>{decision === 'eligible' ? 'WITHIN RULE-BASED RECOMMENDATION' : decision === 'review' ? 'PLEASE REVIEW' : 'OUTSIDE RECOMMENDATION'}</span><h3>{decisionTitle}</h3><p>{decisionReason}</p><small>Recommendations are based on recorded data and are not a guarantee of repayment.</small></div></section>
          </div>
        </div>
      </section>
      <aside className="insights">
        <section className="insight-card">
          <h3>Credit score</h3>
          <div className="score-display"><strong>{assessment.available ? assessment.score : '—'}</strong><span>/ 100</span></div>
          <div className="credit-bar"><span style={{ width: `${assessment.available ? assessment.score : 0}%` }}/></div>
          <div className="credit-values"><span>{assessment.riskLevel}</span><small>{assessment.transactionCount} valid transactions</small></div>
        </section>
        <section className="insight-card">
          <h3>Credit assessment details</h3>
          {assessment.available
            ? <div className="assessment-breakdown">{assessment.components.map(component => <div key={component.key}><span>{component.label}<small>{Math.round(component.weight * 100)}% weight</small></span><strong>{component.score}</strong></div>)}</div>
            : <ul className="insight-list">{assessment.insufficientReasons.map(reason => <li key={reason}>{reason}</li>)}</ul>}
        </section>
        <section className="insight-card">
          <h3>Rule-based insights</h3>
          <ul className="insight-list">{assessment.insights.map(insight => <li key={insight}>{insight}</li>)}</ul>
          {assessment.available && <><h3 className="rationale-title">Recommendation rationale</h3><ul className="insight-list">{assessment.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul></>}
        </section>
      </aside>
    </div>
  )
}

function Reports({ customers, transactions }) {
  const sales = transactions.filter(tx => tx.type !== 'Repayment').reduce((sum, tx) => sum + tx.amount, 0)
  const creditIssued = transactions.filter(tx => tx.type === 'Credit Purchase').reduce((sum, tx) => sum + tx.amount, 0)
  const collected = transactions.filter(tx => tx.type === 'Repayment').reduce((sum, tx) => sum + tx.amount, 0)
  const outstanding = customers.reduce((sum, customer) => sum + customer.outstanding, 0)
  const overdue = customers.filter(customer => customer.late > 0 || customer.missed > 0).reduce((sum, customer) => sum + customer.outstanding, 0)
  const collectionRate = collected + outstanding ? Math.round(collected / (collected + outstanding) * 100) : 0
  return (
    <div className="content">
      <div className="stats-grid">
        <StatCard label="Gross sales" value={`₹${sales.toLocaleString('en-IN')}`} note="All recorded purchases" tone="green" icon="report"/>
        <StatCard label="Udhaar issued" value={`₹${creditIssued.toLocaleString('en-IN')}`} note="Credit purchases recorded" tone="blue" icon="wallet"/>
        <StatCard label="Collections" value={`₹${collected.toLocaleString('en-IN')}`} note="Recorded repayments" tone="purple" icon="swap"/>
        <StatCard label="At-risk outstanding" value={`₹${overdue.toLocaleString('en-IN')}`} note="Customers with late/missed history" tone="amber" icon="clock"/>
      </div>
      <div className="dashboard-grid">
        <section className="panel cash-flow wide"><div className="panel-header"><div><h2>Monthly performance</h2><p>Illustrative sample chart for the MVP</p></div></div><div className="line-chart"><svg viewBox="0 0 700 220" preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f9f78" stopOpacity=".18"/><stop offset="1" stopColor="#0f9f78" stopOpacity="0"/></linearGradient></defs><path d="M20 170 C70 150,100 155,145 125 S220 110,260 135 S335 80,380 95 S450 70,500 82 S570 45,680 55 L680 210 L20 210 Z" fill="url(#fill)"/><path d="M20 170 C70 150,100 155,145 125 S220 110,260 135 S335 80,380 95 S450 70,500 82 S570 45,680 55" fill="none" stroke="#0f9f78" strokeWidth="4"/>{[20,145,260,380,500,680].map((x,i)=><circle key={x} cx={x} cy={[170,125,135,95,82,55][i]} r="5" fill="#fff" stroke="#0f9f78" strokeWidth="3"/>)}</svg><div className="chart-labels"><span>Jul</span><span>Aug</span><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span></div></div></section>
        <section className="panel attention"><div className="panel-header"><div><h2>Collection health</h2><p>Based on recorded repayments and current outstanding</p></div></div><div className="donut"><div className="donut-ring" style={{ background: `conic-gradient(var(--green) 0 ${collectionRate}%, #efc86f ${collectionRate}% 100%)` }}><span><strong>{collectionRate}%</strong><small>Collected</small></span></div><div className="donut-legend"><p><i className="dot sales"/>Collected <strong>₹{collected.toLocaleString('en-IN')}</strong></p><p><i className="dot amber-dot"/>Outstanding <strong>₹{outstanding.toLocaleString('en-IN')}</strong></p></div></div></section>
      </div>
    </div>
  )
}

function Settings({ policy, setPolicy, showToast, downloadBackup, resetDemoData, onRestartTour }) {
  const savePolicy = () => {
    localStorage.setItem('udhaarPolicy', JSON.stringify(policy))
    showToast('Policy saved successfully')
  }
  return (
    <div className="content settings-layout">
      <section className="panel settings-card"><div className="panel-header"><div><h2>Shop policy</h2><p>Configure default credit rules</p></div></div>
        <div className="setting-row"><div><strong>Maximum credit policy</strong><p>Maximum additional credit in the MVP calculation</p></div><div className="amount-input small"><span>₹</span><input type="number" min="0" value={policy.limit} onChange={e => setPolicy({...policy, limit:Math.max(0, Number(e.target.value))})}/></div></div>
        <div className="setting-row"><div><strong>Late-payment handling</strong><p>How recommendations handle past late or missed payments</p></div><select value={policy.overdue} onChange={e => setPolicy({...policy, overdue:e.target.value})}><option>Review</option><option>Reject</option><option>Allow manually</option></select></div>
        <div className="setting-row"><div><strong>Insufficient history</strong><p>Default result for customers with limited data</p></div><select value={policy.lowData} onChange={e => setPolicy({...policy, lowData:e.target.value})}><option>Insufficient data</option><option>Manual review</option></select></div>
        <button className="primary-button" onClick={savePolicy}>Save policy</button>
      </section>
      <section className="panel settings-card"><div className="panel-header"><div><h2>Data & backup</h2><p>Local storage settings</p></div></div><div className="backup-row"><div className="stat-icon green"><Icon name="check"/></div><div><strong>Local data is active</strong><p>Stored in this browser; it is not encrypted.</p></div></div><button className="secondary-button" onClick={downloadBackup}>Download backup</button><button className="secondary-button" onClick={onRestartTour}>Restart Product Tour</button><button className="secondary-button danger" onClick={resetDemoData}>Reset demo data</button></section>
    </div>
  )
}

export default App
