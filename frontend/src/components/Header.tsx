import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useWallet } from '../contexts/WalletContext'
import WalletConnector from './WalletConnector'
import { FiGift, FiMenu, FiX } from 'react-icons/fi'

const Header: React.FC = () => {
  const { isConnected, address, disconnectWallet } = useWallet()
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 8)}...${addr.slice(-8)}`
  }

  const navItems = [
    { path: '/', label: 'Home' },
    ...(isConnected ? [
      { path: '/dashboard', label: 'Dashboard' },
      { path: '/mint', label: 'Mint Gift Card' },
      { path: '/redeem', label: 'Redeem' }
    ] : [])
  ]

  return (
    <header className="bg-white shadow-lg border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <FiGift className="h-8 w-8 text-cardano-blue" />
            <span className="text-xl font-bold text-gray-900">FT Gift Cards</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`font-medium transition-colors duration-200 ${
                  location.pathname === item.path
                    ? 'text-cardano-blue border-b-2 border-cardano-blue pb-1'
                    : 'text-gray-600 hover:text-cardano-blue'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Wallet Section */}
          <div className="hidden md:flex items-center space-x-4">
            {isConnected ? (
              <div className="flex items-center space-x-3">
                <div className="text-sm">
                  <div className="text-gray-600">Connected:</div>
                  <div className="font-mono text-cardano-blue">
                    {formatAddress(address!)}
                  </div>
                </div>
                <button
                  onClick={disconnectWallet}
                  className="btn-secondary text-sm"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <WalletConnector />
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <FiX className="h-6 w-6" />
            ) : (
              <FiMenu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col space-y-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`font-medium transition-colors duration-200 ${
                    location.pathname === item.path
                      ? 'text-cardano-blue'
                      : 'text-gray-600 hover:text-cardano-blue'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              
              {/* Mobile Wallet Section */}
              <div className="pt-4 border-t border-gray-200">
                {isConnected ? (
                  <div className="space-y-2">
                    <div className="text-sm text-gray-600">
                      Connected: {formatAddress(address!)}
                    </div>
                    <button
                      onClick={() => {
                        disconnectWallet()
                        setIsMobileMenuOpen(false)
                      }}
                      className="btn-secondary text-sm w-full"
                    >
                      Disconnect Wallet
                    </button>
                  </div>
                ) : (
                  <WalletConnector />
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header