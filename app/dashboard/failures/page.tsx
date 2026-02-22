import { getFailures } from '@/app/actions/failures'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, AlertCircle, Clock } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { FailureSeverity, FailureStatus } from '@/lib/domain/types'

export const dynamic = 'force-dynamic'

const severityColors: Record<FailureSeverity, string> = {
  critical: 'destructive',
  high: 'default',
  medium: 'secondary',
  low: 'outline',
}

const statusColors: Record<FailureStatus, string> = {
  open: 'destructive',
  in_progress: 'default',
  resolved: 'secondary',
  closed: 'outline',
}

export default async function FailuresPage() {
  const failures = await getFailures()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Falhas Operacionais</h1>
          <p className="text-slate-500">Gerenciar e monitorar falhas do sistema</p>
        </div>
        <Link href="/dashboard/failures/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Nova Falha
          </Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {failures.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="h-12 w-12 text-slate-400" />
              <p className="mt-4 text-sm text-slate-500">Nenhuma falha registrada</p>
            </CardContent>
          </Card>
        ) : (
          failures.map((failure) => (
            <Card key={failure.id} className="transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <Link href={`/dashboard/failures/${failure.id}`}>
                      <CardTitle className="text-lg hover:underline">{failure.title}</CardTitle>
                    </Link>
                    <p className="mt-1 text-sm text-slate-600">{failure.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={severityColors[failure.severity] as any}>{failure.severity}</Badge>
                    <Badge variant={statusColors[failure.status] as any}>{failure.status}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                  <div className="flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{failure.affected_system}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="font-medium">{failure.affected_records}</span>
                    <span>registros afetados</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>
                      {formatDistanceToNow(new Date(failure.detected_at), {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </span>
                  </div>
                  {failure.error_code && (
                    <div className="flex items-center gap-1">
                      <span className="font-mono text-xs">{failure.error_code}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
