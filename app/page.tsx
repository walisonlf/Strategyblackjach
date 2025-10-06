"use client"

import { useState } from "react"
import { CardSelector } from "@/components/card-selector"
import { StrategyDisplay } from "@/components/strategy-display"
import { ProbabilityDisplay } from "@/components/probability-display"
import { GameStats } from "@/components/game-stats"
import { getBasicStrategy } from "@/lib/blackjack-strategy"
import { calculateProbabilities } from "@/lib/probability-calculator"
import type { Card, GameState, ProbabilityAnalysis, AdvancedStats } from "@/lib/types"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart3, TrendingUp, Sparkles } from "lucide-react"

export default function BlackjackAnalyzer() {
  const [gameState, setGameState] = useState<GameState>({
    playerCards: [],
    dealerCard: null,
    recommendation: null,
  })

  const [probabilityAnalysis, setProbabilityAnalysis] = useState<ProbabilityAnalysis | null>(null)

  const [stats, setStats] = useState<AdvancedStats>({
    handsAnalyzed: 0,
    lastRecommendation: null,
    averageWinProbability: 0,
    totalExpectedValue: 0,
    optimalDecisions: 0,
  })

  const handlePlayerCardSelect = (card: Card) => {
    const newPlayerCards = [...gameState.playerCards, card]
    const newGameState = {
      ...gameState,
      playerCards: newPlayerCards,
    }

    if (newGameState.dealerCard) {
      const recommendation = getBasicStrategy(newPlayerCards, newGameState.dealerCard)
      const probAnalysis = calculateProbabilities(newPlayerCards, newGameState.dealerCard)

      newGameState.recommendation = recommendation
      setProbabilityAnalysis(probAnalysis)

      const newAvgWinProb =
        (stats.averageWinProbability * stats.handsAnalyzed + probAnalysis.playerWinProbability) /
        (stats.handsAnalyzed + 1)
      const newTotalEV = stats.totalExpectedValue + probAnalysis.expectedValue

      setStats({
        handsAnalyzed: stats.handsAnalyzed + 1,
        lastRecommendation: recommendation.action,
        averageWinProbability: newAvgWinProb,
        totalExpectedValue: newTotalEV,
        optimalDecisions: stats.optimalDecisions + (probAnalysis.expectedValue > 0 ? 1 : 0),
      })
    }

    setGameState(newGameState)
  }

  const handleDealerCardSelect = (card: Card) => {
    const newGameState = {
      ...gameState,
      dealerCard: card,
    }

    if (gameState.playerCards.length > 0) {
      const recommendation = getBasicStrategy(gameState.playerCards, card)
      const probAnalysis = calculateProbabilities(gameState.playerCards, card)

      newGameState.recommendation = recommendation
      setProbabilityAnalysis(probAnalysis)

      const newAvgWinProb =
        (stats.averageWinProbability * stats.handsAnalyzed + probAnalysis.playerWinProbability) /
        (stats.handsAnalyzed + 1)
      const newTotalEV = stats.totalExpectedValue + probAnalysis.expectedValue

      setStats({
        handsAnalyzed: stats.handsAnalyzed + 1,
        lastRecommendation: recommendation.action,
        averageWinProbability: newAvgWinProb,
        totalExpectedValue: newTotalEV,
        optimalDecisions: stats.optimalDecisions + (probAnalysis.expectedValue > 0 ? 1 : 0),
      })
    }

    setGameState(newGameState)
  }

  const handleReset = () => {
    setGameState({
      playerCards: [],
      dealerCard: null,
      recommendation: null,
    })
    setProbabilityAnalysis(null)
  }

  const removePlayerCard = (index: number) => {
    const newPlayerCards = gameState.playerCards.filter((_, i) => i !== index)
    const newGameState = {
      ...gameState,
      playerCards: newPlayerCards,
      recommendation: null,
    }

    if (newPlayerCards.length > 0 && gameState.dealerCard) {
      const recommendation = getBasicStrategy(newPlayerCards, gameState.dealerCard)
      const probAnalysis = calculateProbabilities(newPlayerCards, gameState.dealerCard)

      newGameState.recommendation = recommendation
      setProbabilityAnalysis(probAnalysis)
    } else {
      setProbabilityAnalysis(null)
    }

    setGameState(newGameState)
  }

  return (
    <div className="min-h-screen gradient-muted">
      <header className="border-b border-border bg-card/80 backdrop-blur-xl shadow-sm">
        <div className="container mx-auto px-4 py-8 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary shadow-lg">
                  <Sparkles className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold tracking-tight text-balance text-foreground">
                    Blackjack Strategy Analyzer
                  </h1>
                  <p className="mt-1 text-base text-muted-foreground text-pretty">
                    Sistema Profissional de Análise Estratégica
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1.5 text-primary">
                  <BarChart3 className="h-4 w-4" />
                  <span className="font-medium">Análise Probabilística Avançada</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-accent/10 px-3 py-1.5 text-accent">
                  <TrendingUp className="h-4 w-4" />
                  <span className="font-medium">Estratégia Otimizada</span>
                </div>
              </div>
            </div>
            <GameStats stats={stats} />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-10 lg:px-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
          <div className="space-y-6">
            <div className="rounded-2xl bg-card p-6 card-shadow-lg border border-border/50">
              <CardSelector
                title="Suas Cartas"
                subtitle="Selecione as cartas que você recebeu"
                selectedCards={gameState.playerCards}
                onCardSelect={handlePlayerCardSelect}
                onCardRemove={removePlayerCard}
                type="player"
              />
            </div>

            <div className="rounded-2xl bg-card p-6 card-shadow-lg border border-border/50">
              <CardSelector
                title="Carta do Dealer"
                subtitle="Selecione a carta visível do dealer"
                selectedCards={gameState.dealerCard ? [gameState.dealerCard] : []}
                onCardSelect={handleDealerCardSelect}
                onCardRemove={() => {
                  setGameState({ ...gameState, dealerCard: null, recommendation: null })
                  setProbabilityAnalysis(null)
                }}
                type="dealer"
                singleCard
              />
            </div>

            <button
              onClick={handleReset}
              className="w-full rounded-xl border-2 border-border bg-secondary px-6 py-4 text-base font-semibold text-secondary-foreground transition-all hover:bg-secondary/80 hover:border-primary/30 hover:shadow-md active:scale-[0.98]"
            >
              Resetar Jogo
            </button>
          </div>

          <div className="rounded-2xl bg-card p-6 card-shadow-lg border border-border/50">
            <Tabs defaultValue="strategy" className="w-full">
              <TabsList className="grid w-full grid-cols-2 h-12 bg-muted p-1">
                <TabsTrigger
                  value="strategy"
                  className="text-base font-medium data-[state=active]:bg-card data-[state=active]:shadow-sm"
                >
                  Estratégia Básica
                </TabsTrigger>
                <TabsTrigger
                  value="probability"
                  className="text-base font-medium data-[state=active]:bg-card data-[state=active]:shadow-sm"
                >
                  Análise Probabilística
                </TabsTrigger>
              </TabsList>

              <TabsContent value="strategy" className="mt-6">
                <StrategyDisplay
                  recommendation={gameState.recommendation}
                  playerCards={gameState.playerCards}
                  dealerCard={gameState.dealerCard}
                />
              </TabsContent>

              <TabsContent value="probability" className="mt-6">
                <ProbabilityDisplay analysis={probabilityAnalysis} />
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <footer className="mt-12 rounded-2xl bg-card/50 backdrop-blur-sm p-8 border border-border/50 card-shadow">
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Sobre o Sistema</h3>
              <p className="text-sm text-muted-foreground leading-relaxed text-pretty">
                Sistema profissional de análise de blackjack com estratégia básica otimizada e cálculos probabilísticos
                avançados.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Recursos</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Estratégia básica completa</li>
                <li>• Análise de probabilidades</li>
                <li>• Cálculo de Expected Value</li>
                <li>• Estatísticas em tempo real</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Precisão</h3>
              <p className="text-sm text-muted-foreground leading-relaxed text-pretty">
                Baseado em teoria matemática comprovada e estratégia básica otimizada para maximizar suas chances de
                vitória.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
