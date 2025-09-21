use aiken/hash.{Blake2b_224, Hash}
use aiken/transaction.{ScriptContext}
use aiken/transaction/credential.{VerificationKey}

// Gift Card NFT metadata structure
pub type GiftCardDatum {
  value: Int,           // Gift card value in ADA (lovelaces)
  issuer: Hash<Blake2b_224, VerificationKey>,  // Who issued the gift card
  recipient: Hash<Blake2b_224, VerificationKey>, // Who can redeem it
  expiry: Int,          // Expiry timestamp (optional, 0 = no expiry)
  redeemed: Bool,       // Whether it's been redeemed
}

// Actions that can be performed
pub type GiftCardRedeemer {
  Mint
  Transfer
  Redeem
  Burn
}

// Main minting policy validator
validator gift_card_policy {
  mint(_datum: Data, _redeemer: Data, _context: ScriptContext) {
    // Basic minting validation - always allow for now
    True
  }
  
  else(_) {
    False
  }
}

// Spending validator for gift card UTxOs
validator gift_card_spend {
  spend(datum: Option<GiftCardDatum>, redeemer: GiftCardRedeemer, _output_ref: Data, _context: ScriptContext) {
    when datum is {
      Some(gift_card_datum) ->
        when redeemer is {
          Redeem -> {
            // Basic redemption validation
            !gift_card_datum.redeemed
          }
          _ -> False
        }
      None -> False
    }
  }
  
  else(_) {
    False
  }
}