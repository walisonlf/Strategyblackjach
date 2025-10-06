import { Card } from "@/components/ui/card"
import type { AdvancedStats } from "@/lib/types"

interface GameStatsProps {
  stats: AdvancedStats
}

export function GameStats({ stats }: GameStatsProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <Card className="px-4 py-3">
        <div className="text-xs text-muted-foreground">Mãos Analisadas</div>
        <div className="mt-1 text-2xl font-bold">{stats.handsAnalyzed}</div>
      </Card>

      {stats.lastRecommendation && (
        <Card className="px-4 py-3">
          <div className="text-xs text-muted-foreground">Última Ação</div>
          <div className="mt-1 text-lg font-semibold">{stats.lastRecommendation}</div>
        </Card>
      )}

      {stats.handsAnalyzed > 0 && (
        <>
          <Card className="px-4 py-3">
            <div className="text-xs text-muted-foreground">Prob. Média Vitória</div>
            <div className="mt-1 text-lg font-bold text-chart-2">{Math.round(stats.averageWinProbability * 100)}%</div>
          </Card>

          <Card className="px-4 py-3">
            <div className="text-xs text-muted-foreground">EV Total</div>
            <div
              className={`mt-1 text-lg font-bold ${stats.totalExpectedValue >= 0 ? "text-chart-2" : "text-chart-1"}`}
            >
              {stats.totalExpectedValue >= 0 ? "+" : ""}
              {Math.round(stats.totalExpectedValue * 10) / 10}
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
