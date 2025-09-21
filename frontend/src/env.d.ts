/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CARDANO_NETWORK: 'Mainnet' | 'Preprod'
  readonly VITE_BLOCKFROST_PROJECT_ID: string
  readonly VITE_API_URL: string
  readonly VITE_DEBUG: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}