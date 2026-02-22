import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileQuestion } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <FileQuestion className="h-6 w-6 text-slate-600" />
            </div>
            <div>
              <CardTitle>Página Não Encontrada</CardTitle>
              <CardDescription>A página solicitada não existe</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-600">
            A página que você está tentando acessar não foi encontrada no sistema.
          </p>

          <Link href="/dashboard">
            <Button className="w-full">Ir para Dashboard</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
