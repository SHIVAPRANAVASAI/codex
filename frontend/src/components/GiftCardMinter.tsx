import { useState } from 'react';
import blockchainService from '../services/blockchainService';
import { TxHash } from 'lucid-cardano';

export default function GiftCardMinter() {
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [error, setError] = useState('');
  const [txHash, setTxHash] = useState('');

  // Connect wallet
  const connectWallet = async () => {
    try {
      setLoading(true);
      setError('');
      const address = await blockchainService.connectWallet();
      setWalletAddress(address);
      setConnected(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Mint gift card
  const mintGiftCard = async () => {
    try {
      setLoading(true);
      setError('');
      
      const result = await blockchainService.mintGiftCard({
        valueAda: 50, // 50 ADA gift card
        recipientAddress: 'addr1q87klhz8m8vedqsz26rex8kmy7p70f23nnanmz08zgxfhftpvz9ndwc9dhpr7fhly3chvxwdc6qyl7mdu8eqs2cyxxjqx5pvrz',
        message: 'Happy Birthday!',
        expiryDays: 30
      });

      setTxHash(result.txHash);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Send ADA
  const sendAda = async () => {
    try {
      setLoading(true);
      setError('');
      
      const txHash = await blockchainService.sendAda(
        'addr1q87klhz8m8vedqsz26rex8kmy7p70f23nnanmz08zgxfhftpvz9ndwc9dhpr7fhly3chvxwdc6qyl7mdu8eqs2cyxxjqx5pvrz',
        10 // Send 10 ADA
      );

      setTxHash(txHash);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Cardano Gift Card Minter</h1>
      
      {!connected && (
        <button
          onClick={connectWallet}
          disabled={loading}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          {loading ? 'Connecting...' : 'Connect Nami Wallet'}
        </button>
      )}

      {connected && (
        <div className="space-y-4">
          <p>Connected Wallet: {walletAddress}</p>
          
          <button
            onClick={mintGiftCard}
            disabled={loading}
            className="bg-green-500 text-white px-4 py-2 rounded mr-2"
          >
            {loading ? 'Minting...' : 'Mint Gift Card'}
          </button>

          <button
            onClick={sendAda}
            disabled={loading}
            className="bg-purple-500 text-white px-4 py-2 rounded"
          >
            {loading ? 'Sending...' : 'Send ADA'}
          </button>

          {txHash && (
            <div className="mt-4">
              <p>Transaction Hash:</p>
              <code className="block bg-gray-100 p-2 rounded">{txHash}</code>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="mt-4 text-red-500">
          Error: {error}
        </div>
      )}
    </div>
  );
}