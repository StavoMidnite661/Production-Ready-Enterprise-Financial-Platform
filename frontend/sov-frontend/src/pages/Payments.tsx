import React, { useState } from 'react'
import { 
  CreditCardIcon,
  PlusIcon,
  QrCodeIcon,
  BanknotesIcon,
  DevicePhoneMobileIcon,
  ShieldCheckIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline'
import { useAppStore } from '../store/appStore'
import { useWallet } from '../contexts/WalletContext'
import { cn } from '../lib/utils'

const paymentMethods = [
  { id: 'crypto', name: 'Cryptocurrency', icon: BanknotesIcon, color: 'blue' },
  { id: 'card', name: 'Credit/Debit Card', icon: CreditCardIcon, color: 'green' },
  { id: 'bank', name: 'Bank Transfer', icon: BanknotesIcon, color: 'purple' },
  { id: 'wallet', name: 'Mobile Wallet', icon: DevicePhoneMobileIcon, color: 'orange' },
]

const recentPayments = [
  {
    id: '1',
    amount: '0.5 ETH',
    usd: '$1,000',
    status: 'completed',
    method: 'crypto',
    recipient: '0x1234...5678',
    date: '2025-01-15',
    type: 'payment'
  },
  {
    id: '2',
    amount: '$500',
    usd: '$500',
    status: 'pending',
    method: 'card',
    recipient: 'merchant@example.com',
    date: '2025-01-14',
    type: 'purchase'
  },
  {
    id: '3',
    amount: '100 USDC',
    usd: '$100',
    status: 'completed',
    method: 'crypto',
    recipient: '0x9876...4321',
    date: '2025-01-13',
    type: 'payment'
  }
]

export default function Payments() {
  const { wallet } = useAppStore()
  const { sendTransaction } = useWallet()
  const [selectedMethod, setSelectedMethod] = useState('crypto')
  const [amount, setAmount] = useState('')
  const [recipient, setRecipient] = useState('')
  const [description, setDescription] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const handleSendPayment = async () => {
    if (!wallet || !amount || !recipient) return

    try {
      setIsProcessing(true)
      const txHash = await sendTransaction(recipient, amount)
      // Handle successful payment
      console.log('Payment sent:', txHash)
    } catch (error) {
      console.error('Payment failed:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon className="w-5 h-5 text-green-600" />
      case 'pending':
        return <ClockIcon className="w-5 h-5 text-yellow-600" />
      case 'failed':
        return <XCircleIcon className="w-5 h-5 text-red-600" />
      default:
        return <ClockIcon className="w-5 h-5 text-gray-600" />
    }
  }

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium"
    switch (status) {
      case 'completed':
        return cn(baseClasses, "bg-green-100 text-green-800")
      case 'pending':
        return cn(baseClasses, "bg-yellow-100 text-yellow-800")
      case 'failed':
        return cn(baseClasses, "bg-red-100 text-red-800")
      default:
        return cn(baseClasses, "bg-gray-100 text-gray-800")
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="text-gray-600 mt-1">Send and receive payments securely</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <QrCodeIcon className="w-4 h-4" />
            <span>QR Code</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <PlusIcon className="w-4 h-4" />
            <span>New Payment</span>
          </button>
        </div>
      </div>

      {/* Quick Send Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Send Payment</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
              <div className="grid grid-cols-2 gap-3">
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setSelectedMethod(method.id)}
                    className={cn(
                      "p-3 rounded-lg border-2 transition-all text-left",
                      selectedMethod === method.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <div className="flex items-center space-x-3">
                      <method.icon className="w-5 h-5 text-gray-600" />
                      <span className="text-sm font-medium text-gray-900">{method.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                  <span className="text-gray-500 text-sm">
                    {selectedMethod === 'crypto' ? 'ETH' : 'USD'}
                  </span>
                </div>
              </div>
            </div>

            {/* Recipient */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Recipient</label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Wallet address or email"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's this payment for?"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Send Button */}
            <button
              onClick={handleSendPayment}
              disabled={!amount || !recipient || isProcessing}
              className={cn(
                "w-full py-3 rounded-lg font-semibold transition-colors",
                !amount || !recipient || isProcessing
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              )}
            >
              {isProcessing ? 'Processing...' : 'Send Payment'}
            </button>
          </div>

          {/* Payment Summary */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-semibold">
                  {amount || '0'} {selectedMethod === 'crypto' ? 'ETH' : 'USD'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">USD Value:</span>
                <span className="font-semibold">
                  ${amount ? (parseFloat(amount) * 2000).toLocaleString() : '0'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Network Fee:</span>
                <span className="font-semibold">~$2.50</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Processing Fee:</span>
                <span className="font-semibold">$0.00</span>
              </div>
              <hr className="my-3" />
              <div className="flex justify-between text-lg">
                <span className="font-semibold">Total:</span>
                <span className="font-bold text-blue-600">
                  {amount ? (parseFloat(amount) * 2000 + 2.50).toFixed(2) : '0.00'} USD
                </span>
              </div>
            </div>

            {/* Compliance Notice */}
            <div className="mt-6 p-3 bg-blue-50 rounded-lg">
              <div className="flex items-start space-x-2">
                <ShieldCheckIcon className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-900">Compliance Protected</p>
                  <p className="text-xs text-blue-700 mt-1">
                    This payment is automatically screened for compliance with AML/KYC regulations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Payments */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Recent Payments</h2>
            <button className="text-sm text-blue-600 hover:text-blue-700">
              View All
            </button>
          </div>
        </div>
        <div className="divide-y divide-gray-200">
          {recentPayments.map((payment) => (
            <div key={payment.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {getStatusIcon(payment.status)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium text-gray-900 capitalize">{payment.type}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-600">{payment.date}</span>
                    </div>
                    <p className="text-sm text-gray-600">
                      To: {payment.recipient}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      Via {payment.method}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{payment.amount}</p>
                  <p className="text-sm text-gray-500">{payment.usd}</p>
                  <span className={getStatusBadge(payment.status)}>
                    {payment.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Volume</p>
              <p className="text-2xl font-bold text-gray-900">$12,450</p>
              <p className="text-sm text-green-600">+15% from last month</p>
            </div>
            <CreditCardIcon className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900">98.5%</p>
              <p className="text-sm text-green-600">+2% from last month</p>
            </div>
            <CheckCircleIcon className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg. Processing Time</p>
              <p className="text-2xl font-bold text-gray-900">2.3s</p>
              <p className="text-sm text-green-600">-0.5s from last month</p>
            </div>
            <ClockIcon className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>
    </div>
  )
}
