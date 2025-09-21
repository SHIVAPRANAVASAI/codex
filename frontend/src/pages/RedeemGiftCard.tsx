import React, { useState, useEffect } from 'react'
import { useWallet } from '../contexts/WalletContext'
import blockchainService from '../services/blockchainService'
import { FiGift, FiCheck, FiClock, FiAlertCircle, FiExternalLink } from 'react-icons/fi'
import toast from 'react-hot-toast'
import type { BlockchainGiftCard } from '../types/giftCard'

interface RedeemableGiftCard extends Omit<BlockchainGiftCard, 'datum'> {
  id: string
  value: number
  issuer: string
  message?: string
  createdAt: string
  expiryTimestamp: number
  datum: any // Keep any for backward compatibility
}

const RedeemGiftCard: React.FC = () => {
  const { lucid, isConnected, blockchainReady } = useWallet()
  const [giftCards, setGiftCards] = useState<RedeemableGiftCard[]>([])
  const [loading, setLoading] = useState(true)
  const [redeeming, setRedeeming] = useState<string | null>(null)

  useEffect(() => {
    if (isConnected) {
      loadRedeemableGiftCards()
    }
  }, [isConnected])

  const loadRedeemableGiftCards = async () => {
    if (!blockchainReady || !isConnected) {
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      // Get real gift cards from blockchain
      const walletGiftCards = await blockchainService.getWalletGiftCards()
      
      const formattedGiftCards: RedeemableGiftCard[] = walletGiftCards.map((card) => {
        // Extract values from datum
        const datumValue = card.datum?.value || 0n
        const datumIssuer = card.datum?.issuer || 'Unknown'
        const datumMessage = card.datum?.message || ''
        const datumExpiry = card.datum?.expiry || 0n

        return {
          id: `${card.policyId}_${card.tokenName}`,
          tokenName: card.tokenName,
          policyId: card.policyId,
          unit: card.unit,
          value: Number(datumValue) / 1_000_000, // Convert lovelace to ADA
          issuer: datumIssuer,
          message: datumMessage,
          createdAt: new Date().toISOString(), // We could store this in metadata
          expiryTimestamp: Number(datumExpiry),
          txHash: card.txHash,
          utxo: card.utxo,
          datum: card.datum
        }
      }).filter(card => !card.datum?.redeemed) // Only show unredeemed cards
      
      setGiftCards(formattedGiftCards)
      
      if (formattedGiftCards.length === 0) {
        toast('No redeemable gift cards found in your wallet', {
          icon: '💳',
          duration: 4000
        })
        console.log('No gift cards found in wallet')
      } else {
        console.log(`Found ${formattedGiftCards.length} gift cards in wallet`)
      }
      
    } catch (error) {
      console.error('Failed to load gift cards from blockchain:', error)
      toast.error('Failed to load gift cards. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const redeemGiftCard = async (giftCard: RedeemableGiftCard) => {
    if (!lucid || !isConnected || !blockchainReady) {
      toast.error('Blockchain service not ready')
      return
    }

    // Check if expired
    if (giftCard.expiryTimestamp > 0 && Date.now() > giftCard.expiryTimestamp) {
      toast.error('This gift card has expired')
      return
    }

    setRedeeming(giftCard.id)
    try {
      toast.loading('Redeeming gift card on blockchain...', { id: 'redeeming' })
      
      // Use real blockchain service to redeem the gift card
      const result = await blockchainService.redeemGiftCard({
        policyId: giftCard.policyId,
        tokenName: giftCard.tokenName
      })
      
      toast.success(`Successfully redeemed ${giftCard.value} ADA!`, { id: 'redeeming' })
      
      console.log('Gift Card Redeemed on Blockchain:', {
        txHash: result.txHash,
        tokenName: giftCard.tokenName,
        policyId: giftCard.policyId
      })

      // Wait for confirmation
      toast.loading('Waiting for blockchain confirmation...', { id: 'confirming' })
      
      const confirmed = await blockchainService.waitForConfirmation(result.txHash)
      
      if (confirmed) {
        toast.success('Redemption confirmed on blockchain!', { id: 'confirming' })
        // Remove redeemed gift card from list
        setGiftCards(prev => prev.filter(card => card.id !== giftCard.id))
      } else {
        toast.error('Redemption confirmation timeout', { id: 'confirming' })
      }
      
    } catch (error) {
      console.error('Blockchain redemption failed:', error)
      toast.error(`Failed to redeem gift card: ${error instanceof Error ? error.message : 'Unknown error'}`, { id: 'redeeming' })
    } finally {
      setRedeeming(null)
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

  const isExpired = (expiryTimestamp: number) => {
    return expiryTimestamp > 0 && Date.now() > expiryTimestamp
  }

  const getExpiryText = (expiryTimestamp: number) => {
    if (expiryTimestamp === 0) return 'No expiry'
    
    const now = Date.now()
    const timeLeft = expiryTimestamp - now
    
    if (timeLeft <= 0) return 'Expired'
    
    const daysLeft = Math.ceil(timeLeft / (24 * 60 * 60 * 1000))
    if (daysLeft === 1) return 'Expires in 1 day'
    if (daysLeft <= 7) return `Expires in ${daysLeft} days`
    
    return `Expires ${new Date(expiryTimestamp).toLocaleDateString()}`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cardano-blue"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Redeem Gift Cards</h1>
        <p className="text-gray-600">Redeem your NFT gift cards for ADA</p>
      </div>

      {/* Gift Cards */}
      {giftCards.length === 0 ? (
        <div className="text-center py-12">
          <FiGift className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No gift cards to redeem</h3>
          <p className="text-gray-600">
            Gift cards you receive will appear here for redemption
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {giftCards.map((giftCard) => {
            const expired = isExpired(giftCard.expiryTimestamp)
            const isCurrentlyRedeeming = redeeming === giftCard.id
            
            return (
              <div
                key={giftCard.id}
                className={`card ${expired ? 'opacity-60' : 'hover:shadow-xl'} transition-all duration-300`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                  {/* Gift Card Info */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-full ${expired ? 'bg-red-100' : 'bg-cardano-light'}`}>
                        {expired ? (
                          <FiAlertCircle className="h-6 w-6 text-red-500" />
                        ) : (
                          <FiGift className="h-6 w-6 text-cardano-blue" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">
                          {giftCard.tokenName}
                        </h3>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <span>From: {formatAddress(giftCard.issuer)}</span>
                          <a
                            href={`https://preprod.cardanoscan.io/transaction/${giftCard.txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-cardano-blue hover:underline flex items-center space-x-1"
                          >
                            <FiExternalLink className="h-3 w-3" />
                            <span>View TX</span>
                          </a>
                        </div>
                      </div>
                    </div>

                    {giftCard.message && (
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-700 italic">"{giftCard.message}"</p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <FiClock className="h-4 w-4" />
                        <span>Created: {formatDate(giftCard.createdAt)}</span>
                      </div>
                      <div className={`flex items-center space-x-1 ${expired ? 'text-red-600' : ''}`}>
                        <FiClock className="h-4 w-4" />
                        <span>{getExpiryText(giftCard.expiryTimestamp)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Value and Action */}
                  <div className="flex flex-col items-end space-y-3">
                    <div className="text-right">
                      <div className="text-3xl font-bold text-cardano-blue">
                        {giftCard.value} ADA
                      </div>
                      <div className="text-sm text-gray-600">
                        ≈ ${(giftCard.value * 0.5).toFixed(2)} USD
                      </div>
                    </div>

                    <button
                      onClick={() => redeemGiftCard(giftCard)}
                      disabled={expired || isCurrentlyRedeeming}
                      className={`px-6 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center space-x-2 ${
                        expired
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : isCurrentlyRedeeming
                          ? 'bg-cardano-blue text-white cursor-not-allowed'
                          : 'bg-cardano-blue hover:bg-cardano-dark text-white'
                      }`}
                    >
                      {isCurrentlyRedeeming ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Redeeming...</span>
                        </>
                      ) : expired ? (
                        <>
                          <FiAlertCircle className="h-4 w-4" />
                          <span>Expired</span>
                        </>
                      ) : (
                        <>
                          <FiCheck className="h-4 w-4" />
                          <span>Redeem Now</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Info Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-3">How Redemption Works:</h3>
        <ul className="text-sm text-blue-800 space-y-2">
          <li className="flex items-start space-x-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Click "Redeem Now" to burn the NFT and receive the ADA value</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>The ADA will be transferred directly to your connected wallet</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Once redeemed, the NFT is permanently destroyed</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-blue-600 mt-0.5">•</span>
            <span>Transaction fees: ~1-2 ADA (deducted from redemption)</span>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default RedeemGiftCard