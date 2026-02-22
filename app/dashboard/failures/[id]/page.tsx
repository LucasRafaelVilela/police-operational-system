import { getFailureById } from '@/app/actions/failures'
import { FailureForm } from '@/components/forms/failure-form'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

export default async function EditFailurePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const failure = await getFailureById(id)

  if (!failure) {
    notFound()
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Editar Falha</h1>
        <p className="text-slate-500">Atualizar informações da falha operacional</p>
      </div>

      <FailureForm mode="edit" failure={failure} />
    </div>
  )
}
