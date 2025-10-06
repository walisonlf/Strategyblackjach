export interface Card {
  rank: string
  suit: string
}

export interface GameState {
  playerCards: Card[]
  dealerCard: Card | null
  recommendation: StrategyRecommendation | null
  probabilityAnalysis: ProbabilityAnalysis | null
  advancedStats: AdvancedStats | null
}

export interface StrategyRecommendation {
  action: "HIT" | "STAND" | "DOUBLE" | "SPLIT"
  reasoning: string
  confidence: number
  tip: string
}

export interface HandValue {
  value: number
  isSoft: boolean
}

export interface ProbabilityAnalysis {
  playerWinProbability: number
  dealerWinProbability: number
  tieProbability: number
  bustProbability: number
  expectedValue: number
  actionProbabilities: {
    action: "HIT" | "STAND" | "DOUBLE" | "SPLIT"
    winProbability: number
    expectedValue: number
  }[]
}

export interface AdvancedStats {
  handsAnalyzed: number
  lastRecommendation: string | null
  averageWinProbability: number
  totalExpectedValue: number
  optimalDecisions: number
}
