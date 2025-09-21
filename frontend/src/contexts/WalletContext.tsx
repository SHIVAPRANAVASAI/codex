import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Lucid, Blockfrost, WalletApi } from 'lucid-cardano'
import toast from 'react-hot-toast'
import blockchainService from '../services/blockchainService'

interface WalletContextType {
  lucid: Lucid | null
  walletApi: WalletApi | null
  address: string | null
  isConnected: boolean
  isLoading: boolean
  connectWallet: (walletName: string) => Promise<void>
  disconnectWallet: () => void
  getBalance: () => Promise<string>
  blockchainReady: boolean
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

function useWallet() {
  const context = useContext(WalletContext)
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}

interface WalletProviderProps {
  children: ReactNode
}

export { useWallet }

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [lucid, setLucid] = useState<Lucid | null>(null)
  const [walletApi, setWalletApi] = useState<WalletApi | null>(null)
  const [address, setAddress] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [blockchainReady, setBlockchainReady] = useState(false)

  // Initialize blockchain service
  useEffect(() => {
    let mounted = true
    
    const initializeBlockchain = async () => {
      try {
        // Wait for blockchain service to initialize
        await blockchainService.waitForInitialization()
        
        if (!mounted) return
        
        const ready = blockchainService.isReady()
        setBlockchainReady(ready)
        
        if (ready) {
          const lucidInstance = blockchainService.getLucid()
          if (lucidInstance) {
            setLucid(lucidInstance)
            console.log('✅ Blockchain service ready')
            
            // Try to reconnect previous wallet
            const previousWallet = localStorage.getItem('connectedWallet')
            if (previousWallet && window.cardano?.[previousWallet]) {
              await connectWallet(previousWallet)
            }
          }
        }
      } catch (error) {
        if (!mounted) return
        console.error('Failed to initialize blockchain:', error)
        toast.error('Failed to initialize blockchain service')
      }
    }

    initializeBlockchain()
    
    return () => {
      mounted = false
    }
  }, [])

  const connectWallet = async (walletName: string) => {
    let toastId: string | undefined;
    setIsLoading(true)
    try {
      if (!blockchainReady) {
        toast.error('Blockchain service is not ready. Please wait a moment...')
        return
      }

      // Check if wallet API is available
      if (typeof window === 'undefined' || !window.cardano) {
        toast.error('Cardano wallet API not found. Please install a wallet extension.')
        return
      }

      // Check if specific wallet is available
      if (!window.cardano[walletName]) {
        toast.error(`${walletName} wallet not found. Please install it first.`)
        return
      }

      // Show loading toast
      toastId = toast.loading('Connecting to wallet...', { duration: 15000 });

      try {
        // Enable wallet and get API
        const walletApi = await window.cardano[walletName].enable()
        setWalletApi(walletApi)

        // Connect through blockchain service
        const address = await blockchainService.connectWallet()
        
        // Update state
        setAddress(address)
        setIsConnected(true)
        
        // Store wallet choice
        localStorage.setItem('connectedWallet', walletName)
        
        // Dismiss loading toast and show success
        if (toastId) toast.dismiss(toastId)
        toast.success(`Connected to ${walletName} wallet`)
      } catch (error: any) {
        console.error('Wallet connection failed:', error)
        
        // Dismiss loading toast and show error
        if (toastId) toast.dismiss(toastId)
        
        // Show appropriate error message
        if (error.message?.includes('message channel closed')) {
          toast.error('Wallet connection timed out. Please try again and confirm the connection request in your wallet.')
        } else {
          toast.error(error.message || 'Failed to connect wallet')
        }
        
        throw error
      }
      
    } catch (error) {
      console.error('Wallet connection failed:', error)
      toast.error('Failed to connect wallet')
    } finally {
      setIsLoading(false)
    }
  }

  const disconnectWallet = () => {
    setWalletApi(null)
    setAddress(null)
    setIsConnected(false)
    localStorage.removeItem('connectedWallet')
    toast.success('Wallet disconnected')
  }

  const getBalance = async (): Promise<string> => {
    if (!lucid || !isConnected) {
      return '0'
    }

    try {
      const utxos = await lucid.wallet.getUtxos()
      const balance = utxos.reduce((total, utxo) => {
        return total + Number(utxo.assets.lovelace || 0)
      }, 0)
      
      // Convert lovelaces to ADA
      return (balance / 1000000).toFixed(2)
    } catch (error) {
      console.error('Failed to get balance:', error)
      return '0'
    }
  }

  // Auto-reconnect on page load
  useEffect(() => {
    const savedWallet = localStorage.getItem('connectedWallet')
    if (savedWallet && lucid) {
      connectWallet(savedWallet)
    }
  }, [lucid])

  const value: WalletContextType = {
    lucid,
    walletApi,
    address,
    isConnected,
    isLoading,
    connectWallet,
    disconnectWallet,
    getBalance,
    blockchainReady
  }

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  )
}

// Extend window object for Cardano wallets
declare global {
  interface Window {
    cardano: {
      [key: string]: {
        enable: () => Promise<WalletApi>
        isEnabled: () => Promise<boolean>
        apiVersion: string
        name: string
        icon: string
      }
    }
  }
}