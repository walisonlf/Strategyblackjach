import type { Card, ProbabilityAnalysis } from "./types"
import { calculateHandValue } from "./blackjack-strategy"

// Probabilidades baseadas em um baralho padrão de 52 cartas
const CARD_PROBABILITIES: { [key: string]: number } = {
  "2": 1 / 13,
  "3": 1 / 13,
  "4": 1 / 13,
  "5": 1 / 13,
  "6": 1 / 13,
  "7": 1 / 13,
  "8": 1 / 13,
  "9": 1 / 13,
  "10": 4 / 13, // 10, J, Q, K
  A: 1 / 13,
}

function getCardValue(rank: string): number {
  if (rank === "A") return 11
  if (["K", "Q", "J"].includes(rank)) return 10
  return Number.parseInt(rank)
}

function getDealerBustProbability(dealerUpCard: number): number {
  // Probabilidades empíricas de bust do dealer baseadas na carta visível
  const bustProbabilities: { [key: number]: number } = {
    2: 0.35,
    3: 0.37,
    4: 0.4,
    5: 0.42,
    6: 0.42,
    7: 0.26,
    8: 0.24,
    9: 0.23,
    10: 0.21,
    11: 0.17, // Ás
  }
  return bustProbabilities[dealerUpCard] || 0.23
}

function calculatePlayerBustProbability(currentValue: number, isSoft: boolean): number {
  if (isSoft) return 0 // Mãos soft não podem estourar no primeiro hit

  if (currentValue >= 21) return currentValue > 21 ? 1 : 0

  // Probabilidade de bust baseada no valor atual
  const bustThreshold = 21 - currentValue
  let bustProb = 0

  for (const [rank, prob] of Object.entries(CARD_PROBABILITIES)) {
    const value = rank === "A" ? 1 : getCardValue(rank) // Ás conta como 1 para evitar bust
    if (value > bustThreshold) {
      bustProb += prob
    }
  }

  return bustProb
}

function calculateDealerFinalValue(dealerUpCard: number): { average: number; standProb: number } {
  // Valores médios finais do dealer baseados na carta visível
  const dealerStats: { [key: number]: { average: number; standProb: number } } = {
    2: { average: 18.4, standProb: 0.65 },
    3: { average: 18.3, standProb: 0.63 },
    4: { average: 18.1, standProb: 0.6 },
    5: { average: 18.0, standProb: 0.58 },
    6: { average: 17.9, standProb: 0.58 },
    7: { average: 18.6, standProb: 0.74 },
    8: { average: 18.7, standProb: 0.76 },
    9: { average: 18.8, standProb: 0.77 },
    10: { average: 18.9, standProb: 0.79 },
    11: { average: 19.2, standProb: 0.83 }, // Ás
  }
  return dealerStats[dealerUpCard] || { average: 18.5, standProb: 0.7 }
}

function calculateWinProbability(
  playerValue: number,
  dealerUpCard: number,
  isSoft: boolean,
): { win: number; lose: number; tie: number } {
  const dealerBustProb = getDealerBustProbability(dealerUpCard)
  const dealerStats = calculateDealerFinalValue(dealerUpCard)

  if (playerValue > 21) {
    return { win: 0, lose: 1, tie: 0 }
  }

  if (playerValue === 21) {
    return { win: 0.85, lose: 0.1, tie: 0.05 }
  }

  // Probabilidade de vitória se o dealer não estourar
  let winIfDealerStands = 0
  let tieIfDealerStands = 0

  if (playerValue > dealerStats.average) {
    winIfDealerStands = 0.65
    tieIfDealerStands = 0.05
  } else if (playerValue === Math.round(dealerStats.average)) {
    winIfDealerStands = 0.35
    tieIfDealerStands = 0.15
  } else {
    winIfDealerStands = 0.25
    tieIfDealerStands = 0.05
  }

  // Combinar probabilidades
  const winProb = dealerBustProb + (1 - dealerBustProb) * winIfDealerStands
  const tieProb = (1 - dealerBustProb) * tieIfDealerStands
  const loseProb = 1 - winProb - tieProb

  return { win: winProb, lose: loseProb, tie: tieProb }
}

function calculateExpectedValue(winProb: number, loseProb: number, tieProb: number, isDouble = false): number {
  const multiplier = isDouble ? 2 : 1
  // EV = (Prob de Vitória × Ganho) - (Prob de Derrota × Perda)
  return (winProb * multiplier - loseProb * multiplier) * 100
}

export function calculateProbabilities(playerCards: Card[], dealerCard: Card): ProbabilityAnalysis {
  const handValue = calculateHandValue(playerCards)
  const dealerValue = getCardValue(dealerCard.rank)

  // Probabilidades para STAND
  const standProbs = calculateWinProbability(handValue.value, dealerValue, handValue.isSoft)
  const standEV = calculateExpectedValue(standProbs.win, standProbs.lose, standProbs.tie)

  // Probabilidades para HIT
  const bustProbAfterHit = calculatePlayerBustProbability(handValue.value, handValue.isSoft)
  let hitWinProb = 0
  let hitLoseProb = 0
  let hitTieProb = 0

  // Simular possíveis cartas após hit
  for (const [rank, prob] of Object.entries(CARD_PROBABILITIES)) {
    const cardValue = getCardValue(rank)
    let newValue = handValue.value + cardValue
    let newIsSoft = handValue.isSoft

    // Ajustar para Ás
    if (rank === "A" && !handValue.isSoft) {
      newValue = handValue.value + 11
      newIsSoft = true
      if (newValue > 21) {
        newValue = handValue.value + 1
        newIsSoft = false
      }
    }

    // Ajustar se estourar com mão soft
    if (newValue > 21 && newIsSoft) {
      newValue -= 10
      newIsSoft = false
    }

    const probs = calculateWinProbability(newValue, dealerValue, newIsSoft)
    hitWinProb += probs.win * prob
    hitLoseProb += probs.lose * prob
    hitTieProb += probs.tie * prob
  }

  const hitEV = calculateExpectedValue(hitWinProb, hitLoseProb, hitTieProb)

  // Probabilidades para DOUBLE (se aplicável)
  const doubleWinProb = hitWinProb
  const doubleLoseProb = hitLoseProb
  const doubleTieProb = hitTieProb
  const doubleEV = calculateExpectedValue(doubleWinProb, doubleLoseProb, doubleTieProb, true)

  // Probabilidades para SPLIT (simplificado)
  const splitWinProb = (standProbs.win + hitWinProb) / 2
  const splitLoseProb = (standProbs.lose + hitLoseProb) / 2
  const splitTieProb = (standProbs.tie + hitTieProb) / 2
  const splitEV = calculateExpectedValue(splitWinProb, splitLoseProb, splitTieProb, true)

  // Determinar melhor ação baseada em EV
  const actionProbabilities = [
    { action: "STAND" as const, winProbability: standProbs.win, expectedValue: standEV },
    { action: "HIT" as const, winProbability: hitWinProb, expectedValue: hitEV },
    { action: "DOUBLE" as const, winProbability: doubleWinProb, expectedValue: doubleEV },
    { action: "SPLIT" as const, winProbability: splitWinProb, expectedValue: splitEV },
  ].sort((a, b) => b.expectedValue - a.expectedValue)

  const bestAction = actionProbabilities[0]

  return {
    playerWinProbability: bestAction.winProbability,
    dealerWinProbability: bestAction.action === "STAND" ? standProbs.lose : hitLoseProb,
    tieProbability: bestAction.action === "STAND" ? standProbs.tie : hitTieProb,
    bustProbability: bustProbAfterHit,
    expectedValue: bestAction.expectedValue,
    actionProbabilities,
  }
}
