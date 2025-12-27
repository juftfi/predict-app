"use client"

import { useState } from "react"
import { TrendingUp, TrendingDown, Activity, Wallet, Sparkles } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PriceChart } from "@/components/price-chart"
import { PredictionForm } from "@/components/prediction-form"
import { PredictionResults } from "@/components/prediction-results"

interface CryptoData {
  symbol: string
  name: string
  currentPrice: number
  change24h: number
  historicalPrices: { date: string; price: number }[]
}

export default function Home() {
  const [selectedCrypto, setSelectedCrypto] = useState<string>("BTC")
  const [isConnected, setIsConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState("")
  const [prediction, setPrediction] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  const cryptoData: Record<string, CryptoData> = {
    BTC: {
      symbol: "BTC",
      name: "Bitcoin",
      currentPrice: 87500,
      change24h: 2.34,
      historicalPrices: [
        { date: "2025-01-01", price: 85240 },
        { date: "2025-01-02", price: 86120 },
        { date: "2025-01-03", price: 87340 },
        { date: "2025-01-04", price: 88950 },
        { date: "2025-01-05", price: 89780 },
        { date: "2025-01-06", price: 88200 },
        { date: "2025-01-07", price: 87100 },
        { date: "2025-01-08", price: 88600 },
        { date: "2025-01-09", price: 89320 },
        { date: "2025-01-10", price: 87500 },
      ],
    },
    ETH: {
      symbol: "ETH",
      name: "Ethereum",
      currentPrice: 3240,
      change24h: 1.87,
      historicalPrices: [
        { date: "2025-01-01", price: 3180 },
        { date: "2025-01-02", price: 3210 },
        { date: "2025-01-03", price: 3265 },
        { date: "2025-01-04", price: 3320 },
        { date: "2025-01-05", price: 3355 },
        { date: "2025-01-06", price: 3290 },
        { date: "2025-01-07", price: 3245 },
        { date: "2025-01-08", price: 3310 },
        { date: "2025-01-09", price: 3280 },
        { date: "2025-01-10", price: 3240 },
      ],
    },
    BNB: {
      symbol: "BNB",
      name: "Binance Coin",
      currentPrice: 625,
      change24h: -0.45,
      historicalPrices: [
        { date: "2025-01-01", price: 610 },
        { date: "2025-01-02", price: 618 },
        { date: "2025-01-03", price: 628 },
        { date: "2025-01-04", price: 635 },
        { date: "2025-01-05", price: 642 },
        { date: "2025-01-06", price: 638 },
        { date: "2025-01-07", price: 620 },
        { date: "2025-01-08", price: 630 },
        { date: "2025-01-09", price: 628 },
        { date: "2025-01-10", price: 625 },
      ],
    },
  }

  const connectWallet = async () => {
    if (typeof window.ethereum !== "undefined") {
      try {
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        })

        // Switch to BSC network
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x38" }], // BSC Mainnet
          })
        } catch (switchError: any) {
          // If network doesn't exist, add it
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: "wallet_addEthereumChain",
              params: [
                {
                  chainId: "0x38",
                  chainName: "BNB Smart Chain",
                  nativeCurrency: {
                    name: "BNB",
                    symbol: "BNB",
                    decimals: 18,
                  },
                  rpcUrls: ["https://bsc-dataseed.binance.org/"],
                  blockExplorerUrls: ["https://bscscan.com/"],
                },
              ],
            })
          }
        }

        setWalletAddress(accounts[0])
        setIsConnected(true)
      } catch (error) {
        console.error("Error connecting wallet:", error)
      }
    } else {
      alert("Please install MetaMask to use this application!")
    }
  }

  const currentData = cryptoData[selectedCrypto]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-chart-1 to-chart-2 flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">BSC Crypto Predictor</h1>
                <p className="text-xs text-muted-foreground">AI-Powered Market Predictions</p>
              </div>
            </div>
            <Button onClick={connectWallet} variant={isConnected ? "outline" : "default"} size="lg" className="gap-2">
              <Wallet className="w-4 h-4" />
              {isConnected ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : "Connect Wallet"}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Crypto Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {Object.values(cryptoData).map((crypto) => (
            <Card
              key={crypto.symbol}
              className={`cursor-pointer transition-all hover:shadow-lg ${
                selectedCrypto === crypto.symbol
                  ? "ring-2 ring-primary shadow-lg"
                  : "hover:ring-1 hover:ring-muted-foreground/20"
              }`}
              onClick={() => setSelectedCrypto(crypto.symbol)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="text-3xl font-bold mb-1">{crypto.symbol}</div>
                    <div className="text-sm text-muted-foreground">{crypto.name}</div>
                  </div>
                  <Badge variant={crypto.change24h >= 0 ? "default" : "destructive"} className="gap-1">
                    {crypto.change24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {crypto.change24h >= 0 ? "+" : ""}
                    {crypto.change24h}%
                  </Badge>
                </div>
                <div className="text-2xl font-bold text-foreground">${crypto.currentPrice.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground mt-1">Current Price</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Chart */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Price History (Jan 1-10, 2025)
                </CardTitle>
                <CardDescription>Historical price data for {currentData.name}</CardDescription>
              </CardHeader>
              <CardContent>
                <PriceChart data={currentData.historicalPrices} symbol={currentData.symbol} />
              </CardContent>
            </Card>

            {prediction && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-chart-1" />
                    AI Prediction Results
                  </CardTitle>
                  <CardDescription>Based on historical data and market analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <PredictionResults prediction={prediction} symbol={currentData.symbol} />
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Prediction Form */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-chart-1" />
                  AI Price Prediction
                </CardTitle>
                <CardDescription>Get AI-powered predictions for {currentData.name}</CardDescription>
              </CardHeader>
              <CardContent>
                <PredictionForm
                  crypto={currentData}
                  isConnected={isConnected}
                  onPredictionComplete={(result) => setPrediction(result)}
                  isLoading={isLoading}
                  setIsLoading={setIsLoading}
                />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Info Section */}
        <Card className="mt-8 bg-gradient-to-br from-chart-1/10 to-chart-2/10 border-chart-1/20">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-chart-1/20 flex items-center justify-center flex-shrink-0">
                <Activity className="w-6 h-6 text-chart-1" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-2">About BSC Crypto Predictor</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  This application uses advanced AI models to analyze historical price data and market trends for
                  Bitcoin (BTC), Ethereum (ETH), and Binance Coin (BNB) on the Binance Smart Chain. Connect your wallet
                  to access personalized predictions and participate in the decentralized prediction market. All
                  predictions are powered by AI and should be used for informational purposes only.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <footer className="border-t border-border/50 mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>BSC Crypto Predictor - AI-Powered Market Analysis</p>
          <p className="text-xs mt-1">Disclaimer: Predictions are for informational purposes only. Always DYOR.</p>
        </div>
      </footer>
    </div>
  )
}
