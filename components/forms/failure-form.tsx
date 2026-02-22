'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { createFailure, updateFailure } from '@/app/actions/failures'
import type { Failure, FailureSeverity, FailureStatus } from '@/lib/domain/types'
import { AlertCircle, Loader2 } from 'lucide-react'

interface FailureFormProps {
  failure?: Failure
  mode: 'create' | 'edit'
}

export function FailureForm({ failure, mode }: FailureFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: failure?.title || '',
    description: failure?.description || '',
    severity: (failure?.severity as FailureSeverity) || ('medium' as FailureSeverity),
    status: (failure?.status as FailureStatus) || ('open' as FailureStatus),
    detected_at: failure?.detected_at || new Date().toISOString().slice(0, 16),
    affected_system: failure?.affected_system || '',
    affected_records: failure?.affected_records?.toString() || '0',
    error_code: failure?.error_code || '',
    stack_trace: failure?.stack_trace || '',
    resolution_notes: failure?.resolution_notes || '',
    assigned_to: failure?.assigned_to || '',
  })

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const dto = {
        title: formData.title,
        description: formData.description,
        severity: formData.severity,
        detected_at: formData.detected_at,
        affected_system: formData.affected_system,
        affected_records: parseInt(formData.affected_records),
        error_code: formData.error_code || undefined,
        stack_trace: formData.stack_trace || undefined,
        assigned_to: formData.assigned_to || undefined,
      }

      let result
      if (mode === 'create') {
        result = await createFailure(dto)
      } else {
        result = await updateFailure(failure!.id, {
          ...dto,
          status: formData.status,
          resolution_notes: formData.resolution_notes || undefined,
        })
      }

      if (result.success) {
        router.push('/dashboard/failures')
        router.refresh()
      } else {
        setError(result.error || 'Erro ao salvar falha')
      }
    } catch (err) {
      setError('Erro inesperado ao salvar')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>{mode === 'create' ? 'Registrar Nova Falha' : 'Editar Falha'}</CardTitle>
          <CardDescription>
            {mode === 'create'
              ? 'Preencha os detalhes da falha operacional detectada'
              : 'Atualize as informações da falha'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                required
                placeholder="Descreva a falha brevemente"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="severity">Severidade *</Label>
              <Select value={formData.severity} onValueChange={(v) => handleChange('severity', v)} disabled={isLoading}>
                <SelectTrigger id="severity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Crítico</SelectItem>
                  <SelectItem value="high">Alto</SelectItem>
                  <SelectItem value="medium">Médio</SelectItem>
                  <SelectItem value="low">Baixo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              required
              rows={4}
              placeholder="Descreva detalhadamente a falha..."
              disabled={isLoading}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="affected_system">Sistema Afetado *</Label>
              <Input
                id="affected_system"
                value={formData.affected_system}
                onChange={(e) => handleChange('affected_system', e.target.value)}
                required
                placeholder="ex: Sistema de Registro"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="affected_records">Registros Afetados *</Label>
              <Input
                id="affected_records"
                type="number"
                value={formData.affected_records}
                onChange={(e) => handleChange('affected_records', e.target.value)}
                required
                min="0"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="detected_at">Data/Hora Detecção *</Label>
              <Input
                id="detected_at"
                type="datetime-local"
                value={formData.detected_at}
                onChange={(e) => handleChange('detected_at', e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="error_code">Código de Erro</Label>
              <Input
                id="error_code"
                value={formData.error_code}
                onChange={(e) => handleChange('error_code', e.target.value)}
                placeholder="ERR-5001"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assigned_to">Responsável (ID)</Label>
              <Input
                id="assigned_to"
                value={formData.assigned_to}
                onChange={(e) => handleChange('assigned_to', e.target.value)}
                placeholder="UUID do usuário responsável"
                disabled={isLoading}
              />
            </div>
          </div>

          {mode === 'edit' && (
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(v) => handleChange('status', v)} disabled={isLoading}>
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Aberto</SelectItem>
                  <SelectItem value="in_progress">Em Progresso</SelectItem>
                  <SelectItem value="resolved">Resolvido</SelectItem>
                  <SelectItem value="closed">Fechado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="stack_trace">Stack Trace</Label>
            <Textarea
              id="stack_trace"
              value={formData.stack_trace}
              onChange={(e) => handleChange('stack_trace', e.target.value)}
              rows={4}
              placeholder="Cole o stack trace completo aqui..."
              disabled={isLoading}
              className="font-mono text-xs"
            />
          </div>

          {mode === 'edit' && (
            <div className="space-y-2">
              <Label htmlFor="resolution_notes">Notas de Resolução</Label>
              <Textarea
                id="resolution_notes"
                value={formData.resolution_notes}
                onChange={(e) => handleChange('resolution_notes', e.target.value)}
                rows={3}
                placeholder="Descreva como a falha foi resolvida..."
                disabled={isLoading}
              />
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === 'create' ? 'Registrar Falha' : 'Atualizar Falha'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading}>
              Cancelar
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}
