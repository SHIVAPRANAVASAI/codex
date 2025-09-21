import React, { useState, useEffect, Suspense } from 'react'
import { useWallet } from '../contexts/WalletContext'
import { FiGift, FiSend, FiClock, FiCheck, FiExternalLink } from 'react-icons/fi'
import toast from 'react-hot-toast'

interface GiftCard {
  id: string
  tokenName: string
  value: number
  status: 'minted' | 'sent' | 'redeemed'
  recipient?: string
  issuer: string
  createdAt: string
  redeemedAt?: string
  txHash: string
}

const Dashboard: React.FC = () => {
  const { address, getBalance, isConnected } = useWallet()
  const [balance, setBalance] = useState('0')
  const [giftCards, setGiftCards] = useState<GiftCard[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'sent' | 'received'>('sent')

  useEffect(() => {
    if (isConnected) {
      loadDashboardData()
    }
  }, [isConnected])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      // Get wallet balance
      const walletBalance = await getBalance()
      setBalance(walletBalance)

      // Mock data - In real implementation, fetch from blockchain
      const mockGiftCards: GiftCard[] = [
        {
          id: '1',
          tokenName: 'GIFT001',
          value: 50,
          status: 'sent',
          recipient: 'addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj0vs2f',
          issuer: address!,
          createdAt: '2024-01-15T10:30:00Z',
          txHash: 'abc123def456'
        },
        {
          id: '2',
          tokenName: 'GIFT002',
          value: 25,
          status: 'redeemed',
          recipient: address!,
          issuer: 'addr1qy3fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj0vs2f',
          createdAt: '2024-01-14T15:45:00Z',
          redeemedAt: '2024-01-16T09:20:00Z',
          txHash: 'def456ghi789'
        }
      ]
      
      setGiftCards(mockGiftCards)
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 12)}...${addr.slice(-8)}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'minted':
        return <FiClock className="h-4 w-4 text-yellow-500" />
      case 'sent':
        return <FiSend className="h-4 w-4 text-blue-500" />
      case 'redeemed':
        return <FiCheck className="h-4 w-4 text-green-500" />
      default:
        return <FiGift className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'minted':
        return 'bg-yellow-100 text-yellow-800'
      case 'sent':
        return 'bg-blue-100 text-blue-800'
      case 'redeemed':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const sentGiftCards = giftCards.filter(card => card.issuer === address)
  const receivedGiftCards = giftCards.filter(card => card.recipient === address)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cardano-blue"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">Dashboard</h1>
            <p className="text-gray-300 mt-1">Manage your NFT gift cards</p>
          </div>
        <div className="mt-4 md:mt-0">
          <div className="text-right">
            <div className="text-sm text-gray-400">Wallet Balance</div>
            <div className="text-2xl font-bold text-cardano-blue">{balance} ADA</div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Gift Cards Sent</p>
              <p className="text-2xl font-bold text-gray-900">{sentGiftCards.length}</p>
            </div>
            <FiSend className="h-8 w-8 text-cardano-blue" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Gift Cards Received</p>
              <p className="text-2xl font-bold text-gray-900">{receivedGiftCards.length}</p>
            </div>
            <FiGift className="h-8 w-8 text-gift-gold" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900">
                {giftCards.reduce((sum, card) => sum + card.value, 0)} ADA
              </p>
            </div>
            <FiCheck className="h-8 w-8 text-gift-green" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('sent')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'sent'
                ? 'border-cardano-blue text-cardano-blue'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Sent Gift Cards ({sentGiftCards.length})
          </button>
          <button
            onClick={() => setActiveTab('received')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'received'
                ? 'border-cardano-blue text-cardano-blue'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Received Gift Cards ({receivedGiftCards.length})
          </button>
        </nav>
      </div>

      {/* Gift Cards List */}
      <div className="space-y-4">
        {(activeTab === 'sent' ? sentGiftCards : receivedGiftCards).map((card) => (
          <div key={card.id} className="bg-gray-800/60 backdrop-blur-md rounded-lg shadow-lg p-6 mb-4 transition-all duration-300 hover:bg-gray-800/80 hover:shadow-purple-500/20 hover:scale-[1.02] hover:shadow-xl group">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                  {getStatusIcon(card.status)}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-semibold text-white group-hover:text-purple-300 transition-colors duration-300">
                      {card.tokenName}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(card.status)}`}>
                      {card.status}
                    </span>
                  </div>
                  <div className="text-sm text-gray-400 space-y-1">
                    <div>Value: <span className="font-medium">{card.value} ADA</span></div>
                    {activeTab === 'sent' && card.recipient && (
                      <div>To: <span className="font-mono">{formatAddress(card.recipient)}</span></div>
                    )}
                    {activeTab === 'received' && (
                      <div>From: <span className="font-mono">{formatAddress(card.issuer)}</span></div>
                    )}
                    <div>Created: {formatDate(card.createdAt)}</div>
                    {card.redeemedAt && (
                      <div>Redeemed: {formatDate(card.redeemedAt)}</div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <div className="text-xl font-bold text-purple-400 group-hover:text-purple-300 transition-colors duration-300">{card.value} ADA</div>
                </div>
                <a
                  href={`https://preprod.cardanoscan.io/transaction/${card.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-purple-300 transition-colors duration-200"
                  title="View on Cardano Explorer"
                >
                  <FiExternalLink className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
        ))}

        {(activeTab === 'sent' ? sentGiftCards : receivedGiftCards).length === 0 && (
          <div className="text-center py-12">
            <FiGift className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">
              No {activeTab} gift cards yet
            </h3>
            <p className="text-gray-400">
              {activeTab === 'sent' 
                ? 'Create your first gift card to get started'
                : 'Gift cards you receive will appear here'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  </div>
  )
}

export default Dashboard