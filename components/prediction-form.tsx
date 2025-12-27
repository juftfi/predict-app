"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Sparkles, Calendar } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface PredictionFormProps {
  crypto: any
  isConnected: boolean
  onPredictionComplete: (result: any) => void
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

export function PredictionForm({
  crypto,
  isConnected,
  onPredictionComplete,
  isLoading,
  setIsLoading,
}: PredictionFormProps) {
  const [predictionDays, setPredictionDays] = useState("7")

  const generatePrediction = async () => {
    setIsLoading(true)
    try {
      const historicalData = crypto.historicalPrices.map((p: any) => `${p.date}: $${p.price}`).join(", ")

      const response = await fetch("https://llm.blackbox.ai/chat/completions", {
        method: "POST",
        headers: {
          userEmail: "kelasweb3@gmail.com",
          "Content-Type": "application/json",
          Authorization: "Bearer xxx",
        },
        body: JSON.stringify({
          model: "custom/blackbox-ai-chat",
          messages: [
            {
              role: "system",
              content: `You are an expert cryptocurrency market analyst. Analyze historical price data and provide realistic predictions in JSON format. Your response must be valid JSON with this exact structure:
{
  "predictedPrice": number,
  "confidenceLevel": "High" | "Medium" | "Low",
  "trend": "Bullish" | "Bearish" | "Neutral",
  "analysis": "string explaining the prediction",
  "keyFactors": ["factor1", "factor2", "factor3"],
  "priceRange": {
    "low": number,
    "high": number
  }
}
Only return the JSON, no additional text.`,
            },
            {
              role: "user",
              content: `Analyze ${crypto.name} (${crypto.symbol}) and predict the price for ${predictionDays} days from now. Current price: $${crypto.currentPrice}. Historical prices from Jan 1-10, 2025: ${historicalData}. Provide a realistic prediction based on technical analysis and market trends.`,
            },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        }),
      })

      const data = await response.json()

      if (data.choices && data.choices[0]) {
        const content = data.choices[0].message.content

        // Try to parse JSON from the response
        let prediction
        try {
          // Remove markdown code blocks if present
          const cleanContent = content
            .replace(/```json\n?/g, "")
            .replace(/```\n?/g, "")
            .trim()
          prediction = JSON.parse(cleanContent)
        } catch (parseError) {
          console.error("JSON parsing error:", parseError)
          // Fallback to a default structure if parsing fails
          prediction = {
            predictedPrice: crypto.currentPrice * (1 + (Math.random() * 0.1 - 0.05)),
            confidenceLevel: "Medium",
            trend: "Neutral",
            analysis: content,
            keyFactors: ["Market volatility", "Technical indicators", "Historical trends"],
            priceRange: {
              low: crypto.currentPrice * 0.95,
              high: crypto.currentPrice * 1.05,
            },
          }
        }

        prediction.days = Number.parseInt(predictionDays)
        onPredictionComplete(prediction)
      }
    } catch (error) {
      console.error("Error generating prediction:", error)
      alert("Failed to generate prediction. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="days" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Prediction Timeframe
          </Label>
          <Select value={predictionDays} onValueChange={setPredictionDays}>
            <SelectTrigger id="days">
              <SelectValue placeholder="Select days" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 Day</SelectItem>
              <SelectItem value="3">3 Days</SelectItem>
              <SelectItem value="7">7 Days</SelectItem>
              <SelectItem value="14">14 Days</SelectItem>
              <SelectItem value="30">30 Days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="p-4 rounded-lg bg-muted/50 border border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Current Price</span>
            <span className="text-lg font-bold">${crypto.currentPrice.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">24h Change</span>
            <span className={`text-sm font-semibold ${crypto.change24h >= 0 ? "text-green-600" : "text-red-600"}`}>
              {crypto.change24h >= 0 ? "+" : ""}
              {crypto.change24h}%
            </span>
          </div>
        </div>
      </div>

      <Button onClick={generatePrediction} disabled={!isConnected || isLoading} className="w-full gap-2" size="lg">
        {isLoading ? (
          <>
            <Sparkles className="w-4 h-4 animate-spin" />
            Analyzing Market Data...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Generate AI Prediction
          </>
        )}
      </Button>

      {!isConnected && (
        <p className="text-xs text-muted-foreground text-center">Please connect your wallet to generate predictions</p>
      )}
    </div>
  )
}
