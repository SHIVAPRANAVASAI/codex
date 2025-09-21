import express from 'express'
import { GiftCardService } from '../services/giftCardService'

const router = express.Router()
const giftCardService = new GiftCardService()

// Get all gift cards for a wallet
router.get('/:walletAddress', async (req, res) => {
  try {
    const { walletAddress } = req.params
    const giftCards = await giftCardService.getGiftCardsByWallet(walletAddress)
    res.json(giftCards)
  } catch (error) {
    console.error('Error fetching gift cards:', error)
    res.status(500).json({ error: 'Failed to fetch gift cards' })
  }
})

// Mint new gift card
router.post('/mint', async (req, res) => {
  try {
    const { value, recipient, issuer, message, expiryDays } = req.body
    
    // Validation
    if (!value || !recipient || !issuer) {
      return res.status(400).json({ error: 'Missing required fields' })
    }
    
    if (value < 1) {
      return res.status(400).json({ error: 'Minimum value is 1 ADA' })
    }
    
    const result = await giftCardService.mintGiftCard({
      value,
      recipient,
      issuer,
      message,
      expiryDays: expiryDays || 0
    })
    
    res.json(result)
  } catch (error) {
    console.error('Error minting gift card:', error)
    res.status(500).json({ error: 'Failed to mint gift card' })
  }
})

// Redeem gift card
router.post('/redeem', async (req, res) => {
  try {
    const { tokenName, walletAddress } = req.body
    
    if (!tokenName || !walletAddress) {
      return res.status(400).json({ error: 'Missing required fields' })
    }
    
    const result = await giftCardService.redeemGiftCard(tokenName, walletAddress)
    res.json(result)
  } catch (error) {
    console.error('Error redeeming gift card:', error)
    res.status(500).json({ error: 'Failed to redeem gift card' })
  }
})

// Get gift card details
router.get('/details/:tokenName', async (req, res) => {
  try {
    const { tokenName } = req.params
    const giftCard = await giftCardService.getGiftCardDetails(tokenName)
    
    if (!giftCard) {
      return res.status(404).json({ error: 'Gift card not found' })
    }
    
    res.json(giftCard)
  } catch (error) {
    console.error('Error fetching gift card details:', error)
    res.status(500).json({ error: 'Failed to fetch gift card details' })
  }
})

// Get transaction history
router.get('/history/:tokenName', async (req, res) => {
  try {
    const { tokenName } = req.params
    const history = await giftCardService.getTransactionHistory(tokenName)
    res.json(history)
  } catch (error) {
    console.error('Error fetching transaction history:', error)
    res.status(500).json({ error: 'Failed to fetch transaction history' })
  }
})

export default router