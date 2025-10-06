"use client"

import { Card } from "@/components/ui/card"
import type { ProbabilityAnalysis } from "@/lib/types"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from "recharts"

interface ProbabilityDisplayProps {
  analysis: ProbabilityAnalysis | null
}

export function ProbabilityDisplay({ analysis }: ProbabilityDisplayProps) {
  if (!analysis) {
    return (
      <Card className="flex h-full min-h-[400px] items-center justify-center p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <svg className="h-10 w-10 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold">Análise Probabilística</h3>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            Selecione suas cartas para visualizar probabilidades detalhadas
          </p>
        </div>
      </Card>
    )
  }

  const outcomeData = [
    {
      name: "Vitória",
      probability: Math.round(analysis.playerWinProbability * 100),
      fill: "hsl(var(--chart-2))",
    },
    {
      name: "Derrota",
      probability: Math.round(analysis.dealerWinProbability * 100),
      fill: "hsl(var(--chart-1))",
    },
    {
      name: "Empate",
      probability: Math.round(analysis.tieProbability * 100),
      fill: "hsl(var(--chart-3))",
    },
  ]

  const actionData = analysis.actionProbabilities.map((action) => ({
    name: action.action,
    ev: Math.round(action.expectedValue * 10) / 10,
    winProb: Math.round(action.winProbability * 100),
  }))

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">Análise de Probabilidades</h2>
          <p className="mt-1 text-sm text-muted-foreground">Cálculos baseados em teoria matemática do blackjack</p>
        </div>

        {/* Key Metrics */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <div className="text-sm font-medium text-muted-foreground">Probabilidade de Vitória</div>
            <div className="mt-2 text-3xl font-bold text-chart-2">
              {Math.round(analysis.playerWinProbability * 100)}%
            </div>
          </div>

          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <div className="text-sm font-medium text-muted-foreground">Valor Esperado (EV)</div>
            <div className={`mt-2 text-3xl font-bold ${analysis.expectedValue >= 0 ? "text-chart-2" : "text-chart-1"}`}>
              {analysis.expectedValue >= 0 ? "+" : ""}
              {Math.round(analysis.expectedValue * 10) / 10}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <div className="text-sm font-medium text-muted-foreground">Risco de Bust</div>
            <div className="mt-2 text-3xl font-bold text-chart-1">{Math.round(analysis.bustProbability * 100)}%</div>
          </div>
        </div>

        {/* Outcome Probabilities Chart */}
        <div className="mb-6">
          <h3 className="mb-4 text-sm font-semibold">Distribuição de Resultados</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={outcomeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Bar dataKey="probability" radius={[8, 8, 0, 0]}>
                  {outcomeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action Comparison */}
        <div>
          <h3 className="mb-4 text-sm font-semibold">Comparação de Ações (Valor Esperado)</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={actionData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={60} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Bar dataKey="ev" radius={[0, 8, 8, 0]}>
                  {actionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.ev >= 0 ? "hsl(var(--chart-2))" : "hsl(var(--chart-1))"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>

      {/* Action Details */}
      <Card className="p-6">
        <h3 className="mb-4 text-sm font-semibold">Detalhes por Ação</h3>
        <div className="space-y-3">
          {analysis.actionProbabilities.map((action, index) => (
            <div
              key={action.action}
              className={`rounded-lg border p-4 ${index === 0 ? "border-primary bg-primary/5" : "border-border bg-muted/30"}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{action.action}</span>
                    {index === 0 && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                        Melhor
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Prob. Vitória: {Math.round(action.winProbability * 100)}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">Valor Esperado</div>
                  <div className={`text-2xl font-bold ${action.expectedValue >= 0 ? "text-chart-2" : "text-chart-1"}`}>
                    {action.expectedValue >= 0 ? "+" : ""}
                    {Math.round(action.expectedValue * 10) / 10}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Educational Info */}
      <Card className="border-accent/50 bg-accent/5 p-6">
        <div className="flex gap-3">
          <div className="text-2xl">📊</div>
          <div>
            <h3 className="text-sm font-semibold">Sobre o Valor Esperado (EV)</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">
              O Valor Esperado representa o retorno médio esperado de uma decisão a longo prazo. Um EV positivo indica
              uma jogada lucrativa, enquanto um EV negativo sugere perda esperada. A estratégia ótima sempre escolhe a
              ação com maior EV.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
