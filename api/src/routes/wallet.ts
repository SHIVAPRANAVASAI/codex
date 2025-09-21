import express from 'express'

const router = express.Router()

// Get wallet balance
router.get('/balance/:address', async (req, res) => {
  try {
    const { address } = req.params
    
    // In real implementation, query blockchain for wallet balance
    // For demo, return mock balance
    const mockBalance = {
      ada: '150.25',
      lovelace: '150250000',
      assets: []
    }
    
    res.json(mockBalance)
  } catch (error) {
    console.error('Error fetching wallet balance:', error)
    res.status(500).json({ error: 'Failed to fetch wallet balance' })
  }
})

// Get wallet UTxOs
router.get('/utxos/:address', async (req, res) => {
  try {
    const { address } = req.params
    
    // Mock UTxOs for demo
    const mockUtxos = [
      {
        txHash: 'abc123def456',
        outputIndex: 0,
        amount: [
          { unit: 'lovelace', quantity: '50000000' }
        ]
      }
    ]
    
    res.json(mockUtxos)
  } catch (error) {
    console.error('Error fetching UTxOs:', error)
    res.status(500).json({ error: 'Failed to fetch UTxOs' })
  }
})

// Validate Cardano address
router.post('/validate-address', (req, res) => {
  try {
    const { address } = req.body
    
    if (!address) {
      return res.status(400).json({ error: 'Address is required' })
    }
    
    // Basic Cardano address validation
    const isValid = address.startsWith('addr1') && address.length > 50
    
    res.json({ 
      valid: isValid,
      network: isValid ? 'testnet' : null
    })
  } catch (error) {
    console.error('Error validating address:', error)
    res.status(500).json({ error: 'Failed to validate address' })
  }
})

export default router