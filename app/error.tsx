'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle } from 'lucide-react'
import { useEffect } from 'react'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[v0] Error boundary caught:', error)
  }, [error])

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <CardTitle>Erro no Sistema</CardTitle>
              <CardDescription>Ocorreu um erro inesperado</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-slate-100 p-3">
            <p className="text-sm font-mono text-slate-700">{error.message || 'Erro desconhecido'}</p>
            {error.digest && (
              <p className="mt-2 text-xs text-slate-500">
                ID: <span className="font-mono">{error.digest}</span>
              </p>
            )}
          </div>

          <div className="flex gap-3">
            <Button onClick={reset} className="w-full">
              Tentar Novamente
            </Button>
            <Button variant="outline" onClick={() => (window.location.href = '/dashboard')} className="w-full">
              Ir para Dashboard
            </Button>
          </div>

          <p className="text-center text-xs text-slate-500">
            Se o problema persistir, entre em contato com o suporte técnico
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
