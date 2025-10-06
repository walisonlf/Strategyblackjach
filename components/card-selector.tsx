"use client"

import type { Card as CardType } from "@/lib/types"
import { Card } from "@/components/ui/card"

const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]
const SUITS = ["♠", "♥", "♦", "♣"]

interface CardSelectorProps {
  title: string
  subtitle: string
  selectedCards: CardType[]
  onCardSelect: (card: CardType) => void
  onCardRemove: (index: number) => void
  type: "player" | "dealer"
  singleCard?: boolean
}

export function CardSelector({
  title,
  subtitle,
  selectedCards,
  onCardSelect,
  onCardRemove,
  type,
  singleCard = false,
}: CardSelectorProps) {
  const handleCardClick = (rank: string, suit: string) => {
    if (singleCard && selectedCards.length > 0) {
      onCardRemove(0)
    }
    onCardSelect({ rank, suit })
  }

  return (
    <Card className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>

      {/* Selected Cards Display */}
      <div className="mb-6 min-h-[100px] rounded-lg border border-border bg-muted/30 p-4">
        {selectedCards.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {selectedCards.map((card, index) => (
              <button
                key={index}
                onClick={() => onCardRemove(index)}
                className="group relative h-24 w-16 rounded-lg border-2 border-border bg-card shadow-lg transition-all hover:scale-105 hover:border-destructive"
              >
                <div className="flex h-full flex-col items-center justify-center">
                  <span
                    className={`text-2xl font-bold ${
                      card.suit === "♥" || card.suit === "♦" ? "text-red-500" : "text-foreground"
                    }`}
                  >
                    {card.rank}
                  </span>
                  <span
                    className={`text-xl ${card.suit === "♥" || card.suit === "♦" ? "text-red-500" : "text-foreground"}`}
                  >
                    {card.suit}
                  </span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-destructive/90 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="text-xs font-medium text-destructive-foreground">Remover</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            Nenhuma carta selecionada
          </div>
        )}
      </div>

      {/* Card Selection Grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground">Selecione uma carta:</h3>
        <div className="grid grid-cols-13 gap-2">
          {RANKS.map((rank) => (
            <div key={rank} className="space-y-2">
              {SUITS.map((suit) => (
                <button
                  key={`${rank}${suit}`}
                  onClick={() => handleCardClick(rank, suit)}
                  className={`flex h-12 w-full items-center justify-center rounded border border-border bg-secondary text-xs font-medium transition-all hover:scale-105 hover:border-primary hover:bg-primary/10 ${
                    suit === "♥" || suit === "♦" ? "text-red-500" : "text-foreground"
                  }`}
                >
                  <span className="flex flex-col items-center leading-tight">
                    <span>{rank}</span>
                    <span className="text-base">{suit}</span>
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
