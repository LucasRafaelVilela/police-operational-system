'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import type { FailureSeverity } from '@/lib/domain/types'

interface SeverityBreakdownProps {
  data: Record<FailureSeverity, number>
}

export function SeverityBreakdown({ data }: SeverityBreakdownProps) {
  const chartConfig = {
    count: {
      label: 'Quantidade',
    },
    critical: {
      label: 'Crítico',
      color: 'hsl(0 84% 60%)',
    },
    high: {
      label: 'Alto',
      color: 'hsl(25 95% 53%)',
    },
    medium: {
      label: 'Médio',
      color: 'hsl(48 96% 53%)',
    },
    low: {
      label: 'Baixo',
      color: 'hsl(142 76% 36%)',
    },
  }

  const chartData = [
    { severity: 'Crítico', count: data.critical, fill: chartConfig.critical.color },
    { severity: 'Alto', count: data.high, fill: chartConfig.high.color },
    { severity: 'Médio', count: data.medium, fill: chartConfig.medium.color },
    { severity: 'Baixo', count: data.low, fill: chartConfig.low.color },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Falhas por Severidade</CardTitle>
        <CardDescription>Distribuição por nível de criticidade</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="severity" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} tickMargin={8} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
