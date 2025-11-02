import React, { useState } from 'react'
import { 
  WalletIcon, 
  ShieldCheckIcon, 
  ChartBarIcon, 
  CreditCardIcon,
  ArrowRightIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline'
import { useWallet, addNetwork } from '../contexts/WalletContext'
import { useAppStore } from '../store/appStore'
import { toast } from 'react-hot-toast'
import { cn } from '../lib/utils'

const features = [
  {
    icon: WalletIcon,
    title: 'Multi-Chain Wallet',
    description: 'Manage assets across Ethereum, Base, and other networks seamlessly'
  },
  {
    icon: ShieldCheckIcon,
    title: 'Compliance First',
    description: 'Built-in PCI DSS, AML/KYC, and FinCEN compliance automation'
  },
  {
    icon: CreditCardIcon,
    title: 'Universal Payments',
    description: 'Accept payments from crypto, cards, bank transfers, and more'
  },
  {
    icon: ChartBarIcon,
    title: 'Real-time Analytics',
    description: 'Track transactions, compliance status, and business metrics'
  }
]

const supportedWallets = [
  {
    name: 'MetaMask',
    description: 'Most popular Web3 wallet',
    icon: '🦊',
    installed: false
  },
  {
    name: 'WalletConnect',
    description: 'Connect 300+ wallets',
    icon: '🔗',
    installed: false
  },
  {
    name: 'Coinbase Wallet',
    description: 'Trusted exchange wallet',
    icon: '🔵',
    installed: false
  },
  {
    name: 'Rainbow',
    description: 'Beautiful mobile wallet',
    icon: '🌈',
    installed: false
  }
]

export default function Login() {
  const { connect } = useWallet()
  const { setLoading } = useAppStore()
  const [isConnecting, setIsConnecting] = useState(false)
  const [showWallets, setShowWallets] = useState(false)

  const handleConnectWallet = async () => {
    try {
      setIsConnecting(true)
      setLoading(true)
      
      if (!window.ethereum) {
        toast.error('No wallet found. Please install MetaMask or a compatible wallet.')
        setShowWallets(true)
        return
      }

      await connect()
    } catch (error: any) {
      toast.error(error.message || 'Failed to connect wallet')
      setShowWallets(true)
    } finally {
      setIsConnecting(false)
      setLoading(false)
    }
  }

  const handleAddBaseNetwork = async () => {
    try {
      await addNetwork(84532) // Base Sepolia
      toast.success('Base network added successfully!')
    } catch (error) {
      toast.error('Failed to add Base network')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="flex">
        {/* Left Side - Branding */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-purple-700 relative overflow-hidden">
          <div className="absolute inset-0 bg-black bg-opacity-10"></div>
          <div className="relative z-10 flex flex-col justify-center px-12 text-white">
            <div className="mb-8">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                  <WalletIcon className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">SOVR</h1>
                  <p className="text-blue-100">Financial Platform</p>
                </div>
              </div>
              <h2 className="text-4xl font-bold mb-4">
                The Future of
                <br />
                <span className="text-yellow-300">Compliant Finance</span>
              </h2>
              <p className="text-xl text-blue-100 mb-8">
                Connect your wallet to access a fully compliant, multi-chain financial platform with built-in regulatory automation.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <div key={index} className="bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur-sm">
                  <feature.icon className="w-8 h-8 mb-3 text-yellow-300" />
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-blue-100">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
          
          {/* Animated Background Elements */}
          <div className="absolute top-10 right-10 w-20 h-20 bg-yellow-300 bg-opacity-20 rounded-full animate-pulse"></div>
          <div className="absolute bottom-20 right-32 w-32 h-32 bg-white bg-opacity-10 rounded-full animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 right-20 w-16 h-16 bg-purple-300 bg-opacity-20 rounded-full animate-pulse delay-500"></div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 lg:px-16">
          <div className="max-w-md mx-auto w-full">
            {/* Mobile Logo */}
            <div className="lg:hidden flex items-center space-x-3 mb-8">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <WalletIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">SOVR</h1>
                <p className="text-sm text-gray-600">Financial Platform</p>
              </div>
            </div>

            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to SOVR</h2>
              <p className="text-gray-600">
                Connect your wallet to access the most advanced compliant financial platform
              </p>
            </div>

            {/* Main Connect Button */}
            <div className="mb-6">
              <button
                onClick={handleConnectWallet}
                disabled={isConnecting}
                className={cn(
                  "w-full flex items-center justify-center space-x-3 px-6 py-4 rounded-lg font-semibold text-lg transition-all duration-200",
                  isConnecting
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 shadow-lg hover:shadow-xl"
                )}
              >
                <WalletIcon className="w-6 h-6" />
                <span>
                  {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                </span>
                {!isConnecting && <ArrowRightIcon className="w-5 h-5" />}
              </button>
            </div>

            {/* Network Info */}
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <ExclamationCircleIcon className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-800">Network Information</h3>
                  <p className="text-sm text-yellow-700 mt-1">
                    Connect to Base Sepolia testnet for development. Mainnet support available.
                  </p>
                  <button
                    onClick={handleAddBaseNetwork}
                    className="mt-2 text-sm text-yellow-800 underline hover:text-yellow-900"
                  >
                    Add Base Network
                  </button>
                </div>
              </div>
            </div>

            {/* Supported Wallets */}
            {showWallets && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Supported Wallets</h3>
                <div className="space-y-3">
                  {supportedWallets.map((wallet) => (
                    <div
                      key={wallet.name}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{wallet.icon}</span>
                        <div>
                          <p className="font-medium text-gray-900">{wallet.name}</p>
                          <p className="text-sm text-gray-500">{wallet.description}</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                        Install
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Security Notice */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <ShieldCheckIcon className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Security & Compliance</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Your wallet connects directly to blockchain networks. We never store private keys. 
                    All transactions comply with PCI DSS, AML/KYC, and FinCEN regulations.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center mt-8 text-sm text-gray-500">
              <p>
                By connecting your wallet, you agree to our{' '}
                <a href="#" className="text-blue-600 hover:text-blue-700 underline">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" className="text-blue-600 hover:text-blue-700 underline">
                  Privacy Policy
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
