// Common types used across the gift card system

pub type GiftCardMetadata {
  name: ByteArray,
  description: ByteArray,
  image: ByteArray,
  value: Int,
  issuer_name: ByteArray,
}

pub type GiftCardConfig {
  min_value: Int,        // Minimum gift card value (in lovelaces)
  max_value: Int,        // Maximum gift card value (in lovelaces)
  fee_percentage: Int,   // Platform fee (in basis points, e.g., 100 = 1%)
  max_expiry_days: Int,  // Maximum expiry period in days
}

pub type TransactionInfo {
  tx_hash: ByteArray,
  timestamp: Int,
  action: ByteArray,     // "mint", "transfer", "redeem", "burn"
}