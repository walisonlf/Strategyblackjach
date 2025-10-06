import { Card } from "@/components/ui/card"
import type { StrategyRecommendation, Card as CardType } from "@/lib/types"
import { calculateHandValue } from "@/lib/blackjack-strategy"

interface StrategyDisplayProps {
  recommendation: StrategyRecommendation | null
  playerCards: CardType[]
  dealerCard: CardType | null
}

export function StrategyDisplay({ recommendation, playerCards, dealerCard }: StrategyDisplayProps) {
  if (!recommendation || playerCards.length === 0 || !dealerCard) {
    return (
      <Card className="flex h-full min-h-[400px] items-center justify-center p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <svg className="h-10 w-10 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold">Aguardando Entrada</h3>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            Selecione suas cartas e a carta do dealer para receber recomendações estratégicas
          </p>
        </div>
      </Card>
    )
  }

  const actionColors = {
    HIT: "bg-primary text-primary-foreground",
    STAND: "bg-destructive text-destructive-foreground",
    DOUBLE: "bg-warning text-warning-foreground",
    SPLIT: "bg-accent text-accent-foreground",
  }

  const actionIcons = {
    HIT: "👆",
    STAND: "✋",
    DOUBLE: "💰",
    SPLIT: "✂️",
  }

  const handValue = calculateHandValue(playerCards)

  return (
    <Card className="p-6">
      <div className="space-y-6">
        {/* Recommendation Header */}
        <div>
          <h2 className="text-xl font-semibold">Recomendação Estratégica</h2>
          <p className="mt-1 text-sm text-muted-foreground">Baseada na estratégia básica otimizada</p>
        </div>

        {/* Main Action */}
        <div className={`rounded-lg p-6 ${actionColors[recommendation.action as keyof typeof actionColors]}`}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium opacity-90">Ação Recomendada</div>
              <div className="mt-1 text-3xl font-bold">{recommendation.action}</div>
            </div>
            <div className="text-5xl">{actionIcons[recommendation.action as keyof typeof actionIcons]}</div>
          </div>
        </div>

        {/* Hand Analysis */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <div className="text-sm font-medium text-muted-foreground">Valor da Sua Mão</div>
            <div className="mt-2 text-2xl font-bold">
              {handValue.isSoft && handValue.value !== 21 ? (
                <>
                  <span className="text-primary">Soft</span> {handValue.value}
                </>
              ) : (
                handValue.value
              )}
            </div>
            {handValue.isSoft && handValue.value !== 21 && (
              <div className="mt-1 text-xs text-muted-foreground">(Ás contado como 11)</div>
            )}
          </div>

          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <div className="text-sm font-medium text-muted-foreground">Carta do Dealer</div>
            <div className="mt-2 text-2xl font-bold">
              {dealerCard.rank}
              <span className={`ml-2 ${dealerCard.suit === "♥" || dealerCard.suit === "♦" ? "text-red-500" : ""}`}>
                {dealerCard.suit}
              </span>
            </div>
          </div>
        </div>

        {/* Reasoning */}
        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="text-sm font-semibold">Análise Estratégica</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">{recommendation.reasoning}</p>
        </div>

        {/* Additional Tips */}
        <div className="rounded-lg bg-accent/10 p-4">
          <div className="flex gap-3">
            <div className="text-2xl">💡</div>
            <div>
              <h3 className="text-sm font-semibold">Dica Profissional</h3>
              <p className="mt-1 text-sm text-muted-foreground text-pretty">{recommendation.tip}</p>
            </div>
          </div>
        </div>

        {/* Confidence Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">Confiança da Recomendação</span>
            <span className="text-muted-foreground">{recommendation.confidence}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary transition-all" style={{ width: `${recommendation.confidence}%` }} />
          </div>
        </div>
      </div>
    </Card>
  )
}
