import React, { createContext, useContext, useEffect, useState } from 'react'
import { ethers } from 'ethers'
import { useAppStore } from '../store/appStore'
import { wsService } from '../services/api'
import { toast } from 'react-hot-toast'

interface WalletContextType {
  isConnected: boolean
  account: string | null
  chainId: number | null
  balance: string
  provider: ethers.BrowserProvider | null
  signer: ethers.JsonRpcSigner | null
  connect: () => Promise<void>
  disconnect: () => void
  switchNetwork: (chainId: number) => Promise<void>
  sendTransaction: (to: string, amount: string, token?: string) => Promise<string>
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}

interface WalletProviderProps {
  children: React.ReactNode
}

export function WalletProvider({ children }: WalletProviderProps) {
  const { wallet, connectWallet, disconnectWallet, setWallet } = useAppStore()
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null)
  const [signer, setSigner] = useState<ethers.JsonRpcSigner | null>(null)

  const connect = async () => {
    try {
      if (!window.ethereum) {
        throw new Error('No wallet found. Please install MetaMask or a compatible wallet.')
      }

      await connectWallet()
      
      const provider = new ethers.BrowserProvider(window.ethereum)
      const accounts = await provider.send('eth_requestAccounts', [])
      
      if (accounts.length > 0) {
        const network = await provider.getNetwork()
        const signer = await provider.getSigner()
        const balance = await provider.getBalance(accounts[0])

        setProvider(provider)
        setSigner(signer)

        // Listen for account changes
        window.ethereum.on('accountsChanged', (accounts: string[]) => {
          if (accounts.length === 0) {
            disconnect()
          } else {
            connect()
          }
        })

        // Listen for chain changes
        window.ethereum.on('chainChanged', () => {
          connect()
        })
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to connect wallet')
      throw error
    }
  }

  const disconnect = () => {
    disconnectWallet()
    setProvider(null)
    setSigner(null)
  }

  const switchNetwork = async (chainId: number) => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }],
      })
      
      // Reconnect to update state
      await connect()
    } catch (error: any) {
      if (error.code === 4902) {
        toast.error('Chain not supported. Please add it manually.')
      } else {
        toast.error('Failed to switch network')
      }
      throw error
    }
  }

  const sendTransaction = async (to: string, amount: string, token?: string) => {
    if (!signer) throw new Error('No wallet connected')

    try {
      let tx
      if (token && token !== 'ETH') {
        // ERC-20 token transfer
        const tokenContract = new ethers.Contract(
          token,
          [
            'function transfer(address to, uint256 amount) public returns (bool)',
            'function decimals() public view returns (uint8)',
          ],
          signer
        )
        const decimals = await tokenContract.decimals()
        tx = await tokenContract.transfer(to, ethers.parseUnits(amount, decimals))
      } else {
        // Native ETH transfer
        tx = await signer.sendTransaction({
          to,
          value: ethers.parseEther(amount),
        })
      }

      toast.success('Transaction sent!')
      return tx.hash
    } catch (error: any) {
      toast.error(error.message || 'Transaction failed')
      throw error
    }
  }

  // Update provider and signer when wallet changes
  useEffect(() => {
    if (wallet?.provider) {
      setProvider(wallet.provider)
      setSigner(wallet.signer)
    }
  }, [wallet])

  const value: WalletContextType = {
    isConnected: !!wallet?.isConnected,
    account: wallet?.address || null,
    chainId: wallet?.chainId || null,
    balance: wallet?.balance || '0',
    provider,
    signer,
    connect,
    disconnect,
    switchNetwork,
    sendTransaction,
  }

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  )
}

// Network configurations
export const SUPPORTED_NETWORKS = {
  1: {
    chainId: '0x1',
    chainName: 'Ethereum Mainnet',
    nativeCurrency: {
      name: 'Ethereum',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://mainnet.infura.io/v3/'],
    blockExplorerUrls: ['https://etherscan.io/'],
  },
  8453: {
    chainId: '0x2105',
    chainName: 'Base',
    nativeCurrency: {
      name: 'Ethereum',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://mainnet.base.org'],
    blockExplorerUrls: ['https://basescan.org/'],
  },
  84532: {
    chainId: '0x14a34',
    chainName: 'Base Sepolia',
    nativeCurrency: {
      name: 'Ethereum',
      symbol: 'ETH',
      decimals: 18,
    },
    rpcUrls: ['https://sepolia.base.org'],
    blockExplorerUrls: ['https://sepolia.basescan.org/'],
  },
}

export const addNetwork = async (chainId: number) => {
  const network = SUPPORTED_NETWORKS[chainId as keyof typeof SUPPORTED_NETWORKS]
  if (!network) {
    throw new Error('Network not supported')
  }

  try {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [network],
    })
  } catch (error) {
    console.error('Failed to add network:', error)
    throw error
  }
}
