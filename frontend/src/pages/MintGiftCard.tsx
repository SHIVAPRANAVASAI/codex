import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWallet } from '../contexts/WalletContext'
import blockchainService from '../services/blockchainService'
import { FiGift, FiUser, FiDollarSign, FiCalendar, FiSend } from 'react-icons/fi'
import toast from 'react-hot-toast'

const MintGiftCard: React.FC = () => {
  const { lucid, address, isConnected, blockchainReady } = useWallet()
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    value: '',
    recipient: '',
    message: '',
    expiryDays: '0', // 0 means no expiry
    giftCardName: ''
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const validateForm = () => {
    if (!formData.value || parseFloat(formData.value) <= 0) {
      toast.error('Please enter a valid gift card value')
      return false
    }
    
    if (parseFloat(formData.value) < 0.0000001) {
      toast.error('Minimum gift card value is 0.0000001 ADA')
      return false
    }

    if (!formData.recipient) {
      toast.error('Please enter recipient address')
      return false
    }

    // Basic Cardano address validation
    if (!formData.recipient.startsWith('addr1')) {
      toast.error('Please enter a valid Cardano address')
      return false
    }

    if (!formData.giftCardName.trim()) {
      toast.error('Please enter a name for your gift card')
      return false
    }

    return true
  }

  const mintGiftCard = async () => {
    if (!validateForm() || !lucid || !isConnected || !blockchainReady) return

    setIsLoading(true)
    try {
      toast.loading('Minting gift card NFT on Cardano blockchain...', { id: 'minting' })
      
      // Use real blockchain service to mint the gift card
      const result = await blockchainService.mintGiftCard({
        valueAda: parseFloat(formData.value),
        recipientAddress: formData.recipient,
        message: formData.message,
        expiryDays: formData.expiryDays === '0' ? undefined : parseInt(formData.expiryDays),
        giftCardName: formData.giftCardName
      })
      
      toast.success('Gift card minted successfully on blockchain!', { id: 'minting' })
      
      console.log('Gift Card Minted on Blockchain:', {
        txHash: result.txHash,
        tokenName: result.tokenName,
        policyId: result.policyId,
        recipient: formData.recipient,
        valueAda: parseFloat(formData.value),
        name: formData.giftCardName
      })
      
      // Transaction is already confirmed by Lucid
      toast.success('Transaction confirmed on blockchain!', { id: 'confirming' })
      
      // Save to local storage for backup
      const giftCards = JSON.parse(localStorage.getItem('giftCards') || '[]')
      giftCards.push({
        ...result,
        recipient: formData.recipient,
        value: parseFloat(formData.value),
        name: formData.giftCardName,
        createdAt: new Date().toISOString()
      })
      localStorage.setItem('giftCards', JSON.stringify(giftCards))
      
      // Navigate to dashboard after successful mint
      setTimeout(() => {
        navigate('/dashboard')
      }, 2000)
      
    } catch (error) {
      console.error('Blockchain minting failed:', error)
      toast.error(`Failed to mint gift card: ${error instanceof Error ? error.message : 'Unknown error'}`, { id: 'minting' })
    } finally {
      setIsLoading(false)
    }
  }

  const expiryOptions = [
    { value: '0', label: 'No Expiry' },
    { value: '7', label: '7 Days' },
    { value: '30', label: '30 Days' },
    { value: '90', label: '90 Days' },
    { value: '365', label: '1 Year' }
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Gift Card</h1>
        <p className="text-gray-600">Mint a new NFT gift card on Cardano blockchain</p>
      </div>

      {/* Form */}
      <div className="card space-y-6">
        {/* Gift Card Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FiGift className="inline h-4 w-4 mr-1" />
            Gift Card Name
          </label>
          <input
            type="text"
            name="giftCardName"
            value={formData.giftCardName}
            onChange={handleInputChange}
            placeholder="e.g., Birthday Gift, Holiday Surprise"
            className="input-field"
            maxLength={50}
          />
          <p className="text-xs text-gray-500 mt-1">
            This will be displayed as the NFT name
          </p>
        </div>

        {/* Value */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FiDollarSign className="inline h-4 w-4 mr-1" />
            Gift Card Value (ADA)
          </label>
          <input
            type="number"
            name="value"
            value={formData.value}
            onChange={handleInputChange}
            placeholder="Enter amount in ADA"
            min="0.0000001"
            step="0.0000001"
            className="input-field"
          />
          <p className="text-xs text-gray-500 mt-1">
            Minimum: 0.0000001 ADA. This amount will be locked in the NFT.
          </p>
        </div>

        {/* Recipient */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FiUser className="inline h-4 w-4 mr-1" />
            Recipient Address
          </label>
          <input
            type="text"
            name="recipient"
            value={formData.recipient}
            onChange={handleInputChange}
            placeholder="addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer..."
            className="input-field font-mono text-sm"
          />
          <p className="text-xs text-gray-500 mt-1">
            Enter the recipient's Cardano wallet address
          </p>
        </div>

        {/* Expiry */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FiCalendar className="inline h-4 w-4 mr-1" />
            Expiry Period
          </label>
          <select
            name="expiryDays"
            value={formData.expiryDays}
            onChange={handleInputChange}
            className="input-field"
          >
            {expiryOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Optional: Set when the gift card expires
          </p>
        </div>

        {/* Message */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Personal Message (Optional)
          </label>
          <textarea
            name="message"
            value={formData.message}
            onChange={handleInputChange}
            placeholder="Add a personal message for the recipient..."
            rows={3}
            className="input-field resize-none"
            maxLength={200}
          />
          <p className="text-xs text-gray-500 mt-1">
            {formData.message.length}/200 characters
          </p>
        </div>

        {/* Preview */}
        {formData.value && formData.giftCardName && (
          <div className="bg-gradient-to-r from-cardano-blue to-cardano-dark rounded-lg p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Gift Card Preview</h3>
            <div className="space-y-2 text-sm">
              <div>Name: {formData.giftCardName}</div>
              <div>Value: {formData.value} ADA</div>
              {formData.message && <div>Message: "{formData.message}"</div>}
              <div>
                Expires: {formData.expiryDays === '0' ? 'Never' : `In ${formData.expiryDays} days`}
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={mintGiftCard}
          disabled={isLoading || !isConnected || !blockchainReady}
          className="w-full btn-primary text-lg py-3 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Minting Gift Card...</span>
            </>
          ) : (
            <>
              <FiSend className="h-5 w-5" />
              <span>Mint Gift Card NFT</span>
            </>
          )}
        </button>

        {/* Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">How it works:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Your ADA will be locked in a smart contract</li>
            <li>• An NFT representing the gift card will be created</li>
            <li>• The NFT will be sent to the recipient's address</li>
            <li>• Only the recipient can redeem the NFT for the ADA value</li>
            <li>• Transaction fees: ~2-3 ADA (returned if unused)</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default MintGiftCard