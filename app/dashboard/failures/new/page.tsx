import { FailureForm } from '@/components/forms/failure-form'

export default function NewFailurePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Nova Falha Operacional</h1>
        <p className="text-slate-500">Registrar uma nova falha detectada no sistema</p>
      </div>

      <FailureForm mode="create" />
    </div>
  )
}
