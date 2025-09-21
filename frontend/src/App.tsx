import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import MintGiftCard from './pages/MintGiftCard'
import RedeemGiftCard from './pages/RedeemGiftCard'
import Dashboard from './pages/Dashboard'
import { WalletProvider } from './contexts/WalletContext'
import Header from './components/Header'

function App() {
  return (
    <Router>
      <WalletProvider>
        <div className="app">
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/mint" element={<MintGiftCard />} />
            <Route path="/redeem" element={<RedeemGiftCard />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </div>
      </WalletProvider>
    </Router>
  )
}

export default App