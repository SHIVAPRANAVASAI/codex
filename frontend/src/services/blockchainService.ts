import { 
  Lucid, 
  Blockfrost, 
  toHex, 
  Data,
  TxHash,
  PolicyId,
  Unit,
  SpendingValidator,
  MintingPolicy,
  Constr,
  fromHex,
  WalletApi
} from 'lucid-cardano';

// Types for configuration
type Network = 'Preprod' | 'Preview' | 'Mainnet';

// Handle Cardano wallet APIs in window
interface CardanoWindow {
  cardano?: {
    nami?: WalletApi;
    lace?: WalletApi;
  };
}

declare global {
  interface Window extends CardanoWindow {}
}

// Smart contract validators
const plutusScripts = {
  validators: [
    {
      title: 'gift_card.gift_card_spend.spend',
      compiledCode: '59016401010029800aba4aba2aba1aab9faab9eaab9dab9cab9a488888888c96600264653001300900198049805000cdc3a400530090024888966002600460146ea800e2646644b3001007899912cc004cdc3a400000315980098081baa00980140310114566002600e00315980098081baa0098014031011456600266e1d20040018acc004c040dd5004c00a018808a2b30013370e9003000c56600260206ea802600500c404500c4034806900d201a15980099b8748000c034dd5000c56600266e1d2004300d375400f19800980298069baa30103011301130113011300e37546020601c6ea800694294500b452820168a50402c601a6ea801e01500a805402901218070009807180780098059baa0038a504020300900130053754015149a2a660069211856616c696461746f722072657475726e65642066616c7365001365640082a6600492011a72656465656d65723a20476966744361726452656465656d6572001601'
    },
    {
      title: 'gift_card.gift_card_mint.mint',
      compiledCode: '587701010029800aba2aba1aab9eaab9dab9cab9a48888896600264653001300700198039804000cc01c0092225980099b8748000c020dd500144c9289bae300a3009375400514a08030600e00260086ea801e293454cc0092411856616c696461746f722072657475726e65642066616c7365001365640041'
    }
  ]
};

export interface GiftCardDatum {
  value: bigint;
  issuer: string;
  recipient: string;
  expiry: bigint;
  redeemed: boolean;
}

export interface GiftCardMetadata {
  name: string;
  description: string;
  image: string;
  value: number;
  issuer_name: string;
}

export class BlockchainService {
  private lucid: Lucid | null = null;
  private giftCardSpendValidator: SpendingValidator | null = null;
  private giftCardMintingPolicy: MintingPolicy | null = null;
  private initialized = false;
  private initializationPromise: Promise<void>;

  constructor() {
    this.initializationPromise = this.initialize();
  }

  private async initialize(): Promise<void> {
    try {
      console.log('🔄 Initializing blockchain service...');
      await this.initializeLucid();
      await this.loadSmartContracts();
      this.initialized = true;
      console.log('✅ Blockchain service fully initialized');
    } catch (error) {
      console.error('❌ Failed to initialize blockchain service:', error);
      this.initialized = false;
      throw error;
    }
  }

  private async loadSmartContracts(): Promise<void> {
    try {
      if (!this.lucid) {
        throw new Error('Lucid must be initialized before loading smart contracts');
      }

      console.log('📜 Loading smart contracts...');
      
      // Load the gift card validator
      const giftCardValidator = plutusScripts.validators.find(
        (v: { title: string }) => v.title === 'gift_card.gift_card_spend.spend'
      );

      if (!giftCardValidator) {
        throw new Error('Gift card validator not found');
      }

      // Load the gift card minting policy
      const giftCardMintingPolicy = plutusScripts.validators.find(
        (v: { title: string }) => v.title === 'gift_card.gift_card_mint.mint'
      );

      if (!giftCardMintingPolicy) {
        throw new Error('Gift card minting policy not found');
      }

      this.giftCardSpendValidator = {
        type: 'PlutusV2',
        script: giftCardValidator.compiledCode
      };

      this.giftCardMintingPolicy = {
        type: 'PlutusV2',
        script: giftCardMintingPolicy.compiledCode
      };

      console.log('✅ Smart contracts loaded successfully');
    } catch (error) {
      console.error('❌ Failed to load smart contracts:', error);
      throw error;
    }
  }

  async waitForInitialization(): Promise<boolean> {
    await this.initializationPromise;
    return this.initialized;
  }

  isReady(): boolean {
    return this.initialized && 
           this.lucid !== null && 
           this.giftCardSpendValidator !== null && 
           this.giftCardMintingPolicy !== null;
  }

  getLucid(): Lucid | null {
    if (!this.initialized) {
      console.warn('Attempting to get Lucid before initialization');
    }
    return this.lucid;
  }

  private async loadCardanoWasm() {
    try {
      console.log('🔄 Loading Cardano WASM...');
      
      if (typeof window === 'undefined') {
        throw new Error('Window is not defined - must run in browser environment');
      }

      // Check if already loaded
      // @ts-ignore
      if (window.CardanoWasm) {
        console.log('✅ Cardano WASM already loaded');
        return true;
      }

      // Wait for window to be fully initialized
      await new Promise(resolve => setTimeout(resolve, 800));

      try {
        // Load the WASM library
        console.log('📦 Importing Cardano WASM...');
        const CardanoWasm = await import('@emurgo/cardano-serialization-lib-browser');
        
        // Store it globally for reuse
        // @ts-ignore
        window.CardanoWasm = CardanoWasm;

        // Give time for WASM to be fully loaded
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Verify the library works
        try {
          // @ts-ignore
          const address = CardanoWasm.Address.from_bech32('addr1q87klhz8m8vedqsz26rex8kmy7p70f23nnanmz08zgxfhftpvz9ndwc9dhpr7fhly3chvxwdc6qyl7mdu8eqs2cyxxjqx5pvrz');
          if (address) {
            console.log('✅ Cardano WASM loaded and verified');
            return true;
          }
        } catch (verifyError) {
          console.error('Failed to verify WASM initialization:', verifyError);
          throw new Error('WASM loaded but verification failed');
        }
      } catch (importError) {
        console.error('Failed to import Cardano WASM:', importError);
        throw new Error('Could not load Cardano WASM library');
      }

      return false;
    } catch (error) {
      console.error('❌ Failed to load Cardano WASM:', error);
      throw error;
    }
  }

  private async initializeLucid() {
    try {
      console.log('🔄 Initializing Lucid...');

      // Load WASM first
      await this.loadCardanoWasm();

      // Get and validate configuration
      const network = (import.meta.env as any).VITE_CARDANO_NETWORK as Network;
      const projectId = (import.meta.env as any).VITE_BLOCKFROST_PROJECT_ID;
      
      if (!network || !['Preprod', 'Preview', 'Mainnet'].includes(network)) {
        throw new Error('Invalid or missing VITE_CARDANO_NETWORK in .env');
      }
      
      if (!projectId?.startsWith(network.toLowerCase())) {
        throw new Error(`Blockfrost Project ID must start with "${network.toLowerCase()}"`);
      }

      // Initialize Blockfrost provider
      const provider = new Blockfrost(
        `https://cardano-${network.toLowerCase()}.blockfrost.io/api/v0`,
        projectId
      );

      console.log(`📡 Connecting to ${network} network via Blockfrost...`);

      try {
        // Initialize Lucid instance with additional error handling
        this.lucid = await Lucid.new(provider, network).catch(error => {
          console.error('Lucid initialization error:', error);
          return null;
        });
        
        // Verify Lucid initialization
        if (!this.lucid) {
          throw new Error('Failed to initialize Lucid instance');
        }

        console.log(`✅ Connected to ${network}`);
        return true;
      } catch (error: any) {
        console.error('Failed to initialize Lucid:', error);
        const errorMessage = error?.message || 'Unknown error';
        throw new Error(`Lucid initialization failed on ${network}: ${errorMessage}`);
      }
    } catch (error) {
      console.error('❌ Failed to initialize Lucid:', error);
      throw error;
    }
  }

  async connectWallet(): Promise<string> {
    try {
      if (!this.lucid) {
        throw new Error('Lucid not initialized');
      }

      const timeout = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
      const connectWithRetry = async (walletApi: any, attempts: number = 3) => {
        for (let i = 0; i < attempts; i++) {
          try {
            console.log(`Attempt ${i + 1} to connect wallet...`);
            const api = await Promise.race([
              walletApi.enable(),
              new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Connection timeout')), 10000)
              )
            ]);
            
            if (!this.lucid) {
              throw new Error('Lucid instance not available');
            }
            
            this.lucid.selectWallet(api);
            const address = await this.lucid.wallet.address();
            console.log('✅ Connected to wallet:', address);
            return address;
          } catch (error) {
            console.warn(`Connection attempt ${i + 1} failed:`, error);
            if (i < attempts - 1) {
              await timeout(1000); // Wait 1 second before retrying
              continue;
            }
            throw error;
          }
        }
        throw new Error('Failed to connect after multiple attempts');
      };

      // Try available wallets
      if (window.cardano?.lace) {
        console.log('🔄 Connecting to Lace wallet...');
        return await connectWithRetry(window.cardano.lace);
      } else if (window.cardano?.nami) {
        console.log('🔄 Connecting to Nami wallet...');
        return await connectWithRetry(window.cardano.nami);
      } else {
        throw new Error('No compatible wallet found. Please install Lace or Nami wallet and refresh.');
      }
    } catch (error) {
      console.error('❌ Failed to connect wallet:', error);
      throw error;
    }
  }

  async verifyTransaction(txHash: TxHash): Promise<boolean> {
    if (!this.lucid) {
      throw new Error('Blockchain service not initialized');
    }

    try {
      console.log('🔄 Verifying transaction:', txHash);
      await this.lucid.awaitTx(txHash);
      console.log('✅ Transaction verified successfully');
      return true;
    } catch (error) {
      console.error('❌ Failed to verify transaction:', error);
      return false;
    }
  }

  async sendAda(recipientAddress: string, amountAda: number): Promise<TxHash> {
    if (!this.lucid) {
      throw new Error('Blockchain service not initialized');
    }

    try {
      const tx = await this.lucid
        .newTx()
        .payToAddress(recipientAddress, { lovelace: BigInt(amountAda * 1_000_000) })
        .complete();

      const signedTx = await tx.sign().complete();
      const txHash = await signedTx.submit();

      console.log('✅ ADA sent successfully:', txHash);
      return txHash;
    } catch (error) {
      console.error('❌ Failed to send ADA:', error);
      throw error;
    }
  }

  async mintGiftCard(params: {
    valueAda: number;
    recipientAddress: string;
    message?: string;
    expiryDays?: number;
  }): Promise<{ txHash: TxHash; tokenName: string; policyId: PolicyId }> {
    if (!this.lucid || !this.giftCardMintingPolicy) {
      throw new Error('Blockchain service not ready');
    }

    try {
      // Validate parameters
      if (!params.valueAda || params.valueAda < 0.0000001) {
        throw new Error('Gift card value must be at least 0.0000001 ADA');
      }

      if (!params.recipientAddress) {
        throw new Error('Recipient address is required');
      }

      // Check wallet connection
      if (!window.cardano?.nami) {
        throw new Error('Please install and enable Nami wallet first');
      }

      // Generate unique token name with timestamp
      const timestamp = Date.now();
      const tokenName = `GIFT_${timestamp}`;
      const tokenNameHex = toHex(new TextEncoder().encode(tokenName));

      // Calculate expiry timestamp
      const expiryTimestamp = params.expiryDays 
        ? BigInt(Date.now() + (params.expiryDays * 24 * 60 * 60 * 1000))
        : 0n;

      // Get current wallet address and credential
      const walletAddress = await this.lucid.wallet.address();
      const walletDetails = this.lucid.utils.getAddressDetails(walletAddress);
      const walletKeyHash = walletDetails.paymentCredential?.hash;

      if (!walletKeyHash) {
        throw new Error('Could not extract wallet credential');
      }

      // Get recipient's payment credential
      const recipientDetails = this.lucid.utils.getAddressDetails(params.recipientAddress);
      const recipientKeyHash = recipientDetails.paymentCredential?.hash;

      if (!recipientKeyHash) {
        throw new Error('Invalid recipient address format');
      }

      // Create gift card datum
      const giftCardDatum: GiftCardDatum = {
        value: BigInt(params.valueAda * 1_000_000), // Convert ADA to lovelaces
        issuer: walletKeyHash,
        recipient: recipientKeyHash,
        expiry: expiryTimestamp,
        redeemed: false
      };

      // Create Plutus data for the UTxO
      const plutusData = Data.to<GiftCardDatum>(giftCardDatum);

      // Get policy ID from minting policy
      const policyId = this.lucid.utils.mintingPolicyToId(this.giftCardMintingPolicy);

      // Create NFT metadata
      const metadata = {
        [policyId]: {
          [tokenName]: {
            name: `Gift Card ${tokenName}`,
            description: params.message || 'A secure NFT gift card on Cardano',
            image: 'ipfs://QmYourGiftCardImageHash', // Replace with actual IPFS hash
            value: params.valueAda,
            issuer: walletAddress,
            recipient: params.recipientAddress,
            expiry: params.expiryDays ? new Date(Number(expiryTimestamp)).toISOString() : 'Never'
          }
        }
      };

      // Build, sign and submit the transaction
      const tx = await this.lucid
        .newTx()
        .mintAssets({
          [policyId + tokenNameHex]: 1n
        })
        .attachMintingPolicy(this.giftCardMintingPolicy)
        .attachMetadata(721, metadata)
        .payToContract(
          params.recipientAddress, 
          { inline: plutusData }, 
          {
            [policyId + tokenNameHex]: 1n,
            lovelace: BigInt(params.valueAda * 1_000_000)
          }
        )
        .complete();

      const signedTx = await tx.sign().complete();
      const txHash = await signedTx.submit();

      console.log('✅ Gift card minted successfully:', {
        txHash,
        tokenName,
        policyId,
        recipient: params.recipientAddress,
        value: params.valueAda
      });

      return { txHash, tokenName, policyId };
    } catch (error) {
      console.error('❌ Failed to mint gift card:', error);
      throw error;
    }
  }

  async redeemGiftCard(params: {
    policyId: PolicyId;
    tokenName: string;
  }): Promise<{ txHash: TxHash }> {
    if (!this.lucid || !this.giftCardSpendValidator || !this.giftCardMintingPolicy) {
      throw new Error('Blockchain service not ready');
    }

    try {
      const tokenNameHex = toHex(new TextEncoder().encode(params.tokenName));
      const unit: Unit = params.policyId + tokenNameHex;

      // Find the UTxO containing the gift card NFT
      const utxos = await this.lucid.wallet.getUtxos();
      const giftCardUtxo = utxos.find(utxo => 
        utxo.assets[unit] && utxo.assets[unit] === 1n
      );

      if (!giftCardUtxo) {
        throw new Error('Gift card NFT not found in wallet');
      }

      // Extract datum from UTxO
      if (!giftCardUtxo.datum) {
        throw new Error('Gift card UTxO missing datum');
      }

      // Create redeemer for redemption
      const redeemer = Data.to(new Constr(2, [])); // Redeem variant

      // Build redemption transaction
      const tx = await this.lucid
        .newTx()
        .collectFrom([giftCardUtxo], redeemer)
        .attachSpendingValidator(this.giftCardSpendValidator)
        .mintAssets({
          [unit]: -1n // Burn the NFT
        })
        .attachMintingPolicy(this.giftCardMintingPolicy)
        .complete();

      // Sign and submit transaction
      const signedTx = await tx.sign().complete();
      const txHash = await signedTx.submit();

      console.log('✅ Gift card redeemed successfully:', {
        txHash,
        tokenName: params.tokenName
      });

      return { txHash };
    } catch (error) {
      console.error('❌ Failed to redeem gift card:', error);
      throw error;
    }
  }

  async getWalletBalance(): Promise<{ lovelace: bigint }> {
    if (!this.lucid) {
      throw new Error('Blockchain service not initialized');
    }

    try {
      const utxos = await this.lucid.wallet.getUtxos();
      const balance = utxos.reduce(
        (acc, utxo) => ({
          lovelace: acc.lovelace + (utxo.assets.lovelace || 0n)
        }),
        { lovelace: 0n }
      );

      return balance;
    } catch (error) {
      console.error('❌ Failed to get wallet balance:', error);
      throw error;
    }
  }

  async getWalletGiftCards(): Promise<{ policyId: string; tokenName: string; unit: string; utxo: any; datum: any }[]> {
    if (!this.lucid) {
      throw new Error('Blockchain service not initialized');
    }

    try {
      // Get all UTXOs in the wallet
      const utxos = await this.lucid.wallet.getUtxos();
      const giftCards: { policyId: string; tokenName: string; unit: string; utxo: any; datum: any }[] = [];

      // Filter UTXOs to find those containing gift card NFTs
      for (const utxo of utxos) {
        // Look through assets in this UTXO
        for (const unit in utxo.assets) {
          if (utxo.assets[unit] === 1n) { // NFTs have quantity 1
            const tokenNameBytes = fromHex(unit.slice(56)); // Remove policy ID part
            const tokenName = new TextDecoder().decode(tokenNameBytes);
            if (tokenName.startsWith('GIFT_')) {
              giftCards.push({
                policyId: unit.slice(0, 56),
                tokenName: tokenName,
                unit: unit,
                utxo: utxo,
                datum: utxo.datum
              });
            }
          }
        }
      }

      return giftCards;
    } catch (error) {
      console.error('❌ Failed to get wallet gift cards:', error);
      throw error;
    }
  }

  async waitForConfirmation(txHash: TxHash, maxAttempts = 60): Promise<boolean> {
    if (!this.lucid) {
      throw new Error('Blockchain service not initialized');
    }

    try {
      let attempts = 0;
      while (attempts < maxAttempts) {
        try {
          // Try to get transaction details from chain
          await this.lucid.awaitTx(txHash);
          return true; // If successful, transaction is confirmed
        } catch (e) {
          // If not found, wait and try again
          await new Promise(resolve => setTimeout(resolve, 1000));
          attempts++;
        }
      }
      return false; // Timeout
    } catch (error) {
      console.error('❌ Failed to wait for confirmation:', error);
      throw error;
    }
  }
} // End of BlockchainService class

// Export singleton instance with default export
const blockchainService = new BlockchainService();
export default blockchainService;
