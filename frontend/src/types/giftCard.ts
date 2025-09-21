export interface GiftCardDatum {
  value: bigint;
  issuer: string;
  recipient: string;
  expiry: bigint;
  redeemed: boolean;
  message?: string;
}

export interface GiftCardMetadata {
  name: string;
  description: string;
  image: string;
  value: number;
  issuer_name: string;
}

export interface BlockchainGiftCard {
  policyId: string;
  tokenName: string;
  unit: string;
  utxo: any;
  datum: GiftCardDatum;
  txHash: string;
}

export interface GiftCardMintParams {
  valueAda: number;
  recipientAddress: string;
  message?: string;
  expiryDays?: number;
  giftCardName: string;
}

export interface GiftCardMintResult {
  txHash: string;
  tokenName: string;
  policyId: string;
  metadata: GiftCardMetadata;
}