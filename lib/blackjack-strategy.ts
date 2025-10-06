import type { Card, StrategyRecommendation, HandValue } from "./types"

export function calculateHandValue(cards: Card[]): HandValue {
  let value = 0
  let aces = 0

  for (const card of cards) {
    if (card.rank === "A") {
      aces++
      value += 11
    } else if (["K", "Q", "J"].includes(card.rank)) {
      value += 10
    } else {
      value += Number.parseInt(card.rank)
    }
  }

  // Adjust for aces
  while (value > 21 && aces > 0) {
    value -= 10
    aces--
  }

  const isSoft = aces > 0 && value <= 21

  return { value, isSoft }
}

function getDealerValue(card: Card): number {
  if (card.rank === "A") return 11
  if (["K", "Q", "J"].includes(card.rank)) return 10
  return Number.parseInt(card.rank)
}

function isPair(cards: Card[]): boolean {
  if (cards.length !== 2) return false
  const value1 =
    cards[0].rank === "A" ? 11 : ["K", "Q", "J"].includes(cards[0].rank) ? 10 : Number.parseInt(cards[0].rank)
  const value2 =
    cards[1].rank === "A" ? 11 : ["K", "Q", "J"].includes(cards[1].rank) ? 10 : Number.parseInt(cards[1].rank)
  return value1 === value2
}

export function getBasicStrategy(playerCards: Card[], dealerCard: Card): StrategyRecommendation {
  const handValue = calculateHandValue(playerCards)
  const dealerValue = getDealerValue(dealerCard)
  const canDouble = playerCards.length === 2
  const canSplit = isPair(playerCards)

  // Blackjack
  if (handValue.value === 21 && playerCards.length === 2) {
    return {
      action: "STAND",
      reasoning: "Você tem Blackjack! Esta é a melhor mão possível no jogo.",
      confidence: 100,
      tip: "Blackjack paga 3:2 na maioria dos cassinos. Aproveite sua vitória!",
    }
  }

  // Bust
  if (handValue.value > 21) {
    return {
      action: "STAND",
      reasoning: "Sua mão estourou (bust). Você perdeu esta rodada.",
      confidence: 100,
      tip: "Sempre preste atenção ao valor total da sua mão para evitar estourar.",
    }
  }

  // Pair splitting strategy
  if (canSplit) {
    const pairRank = playerCards[0].rank

    // Always split Aces and 8s
    if (pairRank === "A") {
      return {
        action: "SPLIT",
        reasoning: "Sempre divida Ases. Cada Ás pode se tornar uma mão forte com uma carta de valor 10.",
        confidence: 100,
        tip: "Dividir Ases é uma das jogadas mais lucrativas no blackjack.",
      }
    }

    if (pairRank === "8") {
      return {
        action: "SPLIT",
        reasoning: "16 é uma mão fraca. Dividir 8s dá a você duas chances de melhorar para 18.",
        confidence: 95,
        tip: "Sempre divida 8s, independentemente da carta do dealer.",
      }
    }

    // Never split 10s or 5s
    if (["10", "J", "Q", "K"].includes(pairRank)) {
      return {
        action: "STAND",
        reasoning: "20 é uma mão excelente. Nunca divida cartas de valor 10.",
        confidence: 100,
        tip: "Manter 20 é quase sempre melhor do que arriscar duas mãos separadas.",
      }
    }

    if (pairRank === "5") {
      if (dealerValue <= 9 && canDouble) {
        return {
          action: "DOUBLE",
          reasoning: "10 é uma ótima mão para dobrar contra cartas fracas do dealer.",
          confidence: 90,
          tip: "Nunca divida 5s. Trate-os como um 10 e considere dobrar.",
        }
      }
    }
  }

  // Soft hands (with Ace counted as 11)
  if (handValue.isSoft && handValue.value !== 21) {
    // Soft 19-20
    if (handValue.value >= 19) {
      return {
        action: "STAND",
        reasoning: "Soft 19 ou 20 são mãos muito fortes. Fique parado.",
        confidence: 95,
        tip: "Mãos soft altas são difíceis de melhorar significativamente.",
      }
    }

    // Soft 18
    if (handValue.value === 18) {
      if (dealerValue >= 9) {
        return {
          action: "HIT",
          reasoning: "Soft 18 contra 9, 10 ou Ás do dealer é vulnerável. Tente melhorar.",
          confidence: 80,
          tip: "Soft 18 parece forte, mas pode ser melhorada contra cartas altas do dealer.",
        }
      }
      if (dealerValue <= 6 && canDouble) {
        return {
          action: "DOUBLE",
          reasoning: "Soft 18 contra carta fraca do dealer é uma boa oportunidade para dobrar.",
          confidence: 85,
          tip: "Aproveite a fraqueza do dealer para maximizar seus ganhos.",
        }
      }
      return {
        action: "STAND",
        reasoning: "Soft 18 é uma mão decente contra cartas médias do dealer.",
        confidence: 75,
        tip: "Soft 18 é uma mão de transição - nem forte nem fraca.",
      }
    }

    // Soft 17 or less
    if (dealerValue <= 6 && canDouble && handValue.value >= 15) {
      return {
        action: "DOUBLE",
        reasoning: "Mãos soft contra cartas fracas do dealer são ótimas para dobrar.",
        confidence: 85,
        tip: "Você não pode estourar em uma mão soft, então seja agressivo.",
      }
    }

    return {
      action: "HIT",
      reasoning: "Mãos soft baixas devem sempre pedir carta. Você não pode estourar.",
      confidence: 90,
      tip: "A beleza das mãos soft é que você pode pedir cartas sem risco de estourar.",
    }
  }

  // Hard hands
  // 17 or higher
  if (handValue.value >= 17) {
    return {
      action: "STAND",
      reasoning: "17 ou mais é uma mão forte. O risco de estourar é muito alto.",
      confidence: 95,
      tip: "A casa geralmente fica em 17. Você deve fazer o mesmo.",
    }
  }

  // 13-16 (stiff hands)
  if (handValue.value >= 13 && handValue.value <= 16) {
    if (dealerValue <= 6) {
      return {
        action: "STAND",
        reasoning: "O dealer tem uma carta fraca e provavelmente vai estourar. Fique parado.",
        confidence: 85,
        tip: "Quando o dealer mostra fraqueza, deixe-o estourar primeiro.",
      }
    }
    return {
      action: "HIT",
      reasoning: "Sua mão é fraca contra uma carta forte do dealer. Você precisa melhorar.",
      confidence: 80,
      tip: "Mãos de 13-16 são as mais difíceis. Siga a estratégia básica rigorosamente.",
    }
  }

  // 12
  if (handValue.value === 12) {
    if (dealerValue >= 4 && dealerValue <= 6) {
      return {
        action: "STAND",
        reasoning: "O dealer tem alta chance de estourar. Fique parado com 12.",
        confidence: 75,
        tip: "12 é uma mão marginal. A carta do dealer faz toda a diferença.",
      }
    }
    return {
      action: "HIT",
      reasoning: "12 é muito fraco. Peça carta para tentar melhorar.",
      confidence: 80,
      tip: "Apenas 4 cartas (10, J, Q, K) farão você estourar de 12.",
    }
  }

  // 11
  if (handValue.value === 11) {
    if (canDouble) {
      return {
        action: "DOUBLE",
        reasoning: "11 é a melhor mão para dobrar. Alta chance de conseguir 21.",
        confidence: 100,
        tip: "Dobrar em 11 é uma das jogadas mais lucrativas no blackjack.",
      }
    }
    return {
      action: "HIT",
      reasoning: "11 é excelente. Peça carta (você não pode estourar).",
      confidence: 95,
      tip: "Se não puder dobrar, sempre peça carta em 11.",
    }
  }

  // 10
  if (handValue.value === 10) {
    if (dealerValue <= 9 && canDouble) {
      return {
        action: "DOUBLE",
        reasoning: "10 contra carta fraca do dealer é ótimo para dobrar.",
        confidence: 95,
        tip: "Você tem boa chance de conseguir 20, uma mão muito forte.",
      }
    }
    return {
      action: "HIT",
      reasoning: "10 é uma boa mão. Peça carta para tentar chegar a 20.",
      confidence: 85,
      tip: "Cartas de valor 10 são as mais comuns no baralho.",
    }
  }

  // 9
  if (handValue.value === 9) {
    if (dealerValue >= 3 && dealerValue <= 6 && canDouble) {
      return {
        action: "DOUBLE",
        reasoning: "9 contra carta fraca do dealer é uma boa oportunidade para dobrar.",
        confidence: 85,
        tip: "Aproveite a fraqueza do dealer para maximizar ganhos.",
      }
    }
    return {
      action: "HIT",
      reasoning: "9 é muito baixo. Peça carta para melhorar.",
      confidence: 90,
      tip: "Você precisa de pelo menos 17 para ter uma chance decente.",
    }
  }

  // 8 or less
  return {
    action: "HIT",
    reasoning: "Sua mão é muito fraca. Sempre peça carta com 8 ou menos.",
    confidence: 100,
    tip: "Não há risco de estourar com 8 ou menos. Continue pedindo cartas.",
  }
}
