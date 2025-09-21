import React, { useState, useEffect } from 'react'
import { useWallet } from '../contexts/WalletContext'
import { FiCreditCard, FiChevronDown } from 'react-icons/fi'

interface WalletOption {
  name: string
  displayName: string
  icon: string
}

const WalletConnector: React.FC = () => {
  const { connectWallet, isLoading } = useWallet()
  const [availableWallets, setAvailableWallets] = useState<WalletOption[]>([])
  const [showDropdown, setShowDropdown] = useState(false)

  // Common Cardano wallets
  const supportedWallets: WalletOption[] = [
    { name: 'nami', displayName: 'Nami', icon: '🦎' },
    { name: 'eternl', displayName: 'Eternl', icon: '♾️' },
    { name: 'flint', displayName: 'Flint', icon: '🔥' },
    { name: 'yoroi', displayName: 'Yoroi', icon: '🌸' },
    { name: 'gerowallet', displayName: 'Gero', icon: '🚀' },
    { name: 'typhoncip30', displayName: 'Typhon', icon: '🌊' }
  ]

  useEffect(() => {
    // Check which wallets are actually installed
    const checkAvailableWallets = () => {
      if (typeof window !== 'undefined' && window.cardano) {
        const available = supportedWallets.filter(wallet => {
          try {
            return !!window.cardano[wallet.name]
          } catch {
            return false
          }
        })
        setAvailableWallets(available)
        
        if (available.length > 0) {
          console.log('Available wallets:', available.map(w => w.displayName).join(', '))
        }
      }
    }

    // Check immediately
    checkAvailableWallets()
    
    // Then check periodically for late-loading wallets
    const interval = setInterval(checkAvailableWallets, 1000)
    
    // Clean up after 10 seconds
    const timeout = setTimeout(() => {
      clearInterval(interval)
      // Final check for any wallets
      checkAvailableWallets()
    }, 10000)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [])

  const handleWalletConnect = async (walletName: string) => {
    await connectWallet(walletName)
    setShowDropdown(false)
  }

  if (availableWallets.length === 0) {
    return (
      <div className="text-center">
        <div className="text-sm text-gray-600 mb-2">
          No Cardano wallets detected
        </div>
        <a
          href="https://namiwallet.io/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-cardano-blue hover:underline text-sm"
        >
          Install Nami Wallet
        </a>
      </div>
    )
  }

  if (availableWallets.length === 1) {
    return (
      <button
        onClick={() => handleWalletConnect(availableWallets[0].name)}
        disabled={isLoading}
        className="btn-primary flex items-center space-x-2"
      >
        <FiCreditCard className="h-4 w-4" />
        <span>
          {isLoading ? 'Connecting...' : `Connect ${availableWallets[0].displayName}`}
        </span>
      </button>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        disabled={isLoading}
        className="btn-primary flex items-center space-x-2"
      >
        <FiCreditCard className="h-4 w-4" />
        <span>{isLoading ? 'Connecting...' : 'Connect Wallet'}</span>
        <FiChevronDown className="h-4 w-4" />
      </button>

      {showDropdown && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="py-2">
            {availableWallets.map((wallet) => (
              <button
                key={wallet.name}
                onClick={() => handleWalletConnect(wallet.name)}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3 transition-colors duration-200"
              >
                <span className="text-lg">{wallet.icon}</span>
                <span className="font-medium">{wallet.displayName}</span>
              </button>
            ))}
          </div>
          <div className="border-t border-gray-200 px-4 py-2">
            <div className="text-xs text-gray-500">
              Make sure your wallet is set to Cardano Testnet
            </div>
          </div>
        </div>
      )}

      {/* Backdrop to close dropdown */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        />
      )}
    </div>
  )
}

export default WalletConnector