import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Clock } from 'lucide-react'
import type { Failure } from '@/lib/domain/types'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Link from 'next/link'

interface CriticalFailuresListProps {
  failures: Failure[]
}

export function CriticalFailuresList({ failures }: CriticalFailuresListProps) {
  if (failures.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            Falhas Críticas Abertas
          </CardTitle>
          <CardDescription>Nenhuma falha crítica no momento</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-500">Todas as falhas críticas foram resolvidas.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-red-600" />
          Falhas Críticas Abertas
        </CardTitle>
        <CardDescription>{failures.length} requerem atenção imediata</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {failures.map((failure) => (
            <Link key={failure.id} href={`/failures/${failure.id}`}>
              <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50/50 p-3 transition-colors hover:bg-red-100/50">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-900">{failure.title}</p>
                    <Badge variant="destructive" className="shrink-0">
                      {failure.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600">{failure.affected_system}</p>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3 w-3" />
                    <span>
                      {formatDistanceToNow(new Date(failure.detected_at), {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
