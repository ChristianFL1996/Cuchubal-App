'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { toast } from 'sonner'
import { ArrowLeft, PiggyBank, Users, DollarSign } from 'lucide-react'
import { createCuchubal } from '@/lib/actions'

export default function NewCuchubalPage() {
  const [nombre, setNombre] = useState('')
  const [montoTotal, setMontoTotal] = useState('')
  const [numParticipantes, setNumParticipantes] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)

    const result = await createCuchubal({
      nombre,
      monto_total: parseFloat(montoTotal),
      num_participantes: parseInt(numParticipantes),
    })

    if (result.error) {
      toast.error('Error al crear cuchubal', {
        description: result.error,
      })
      setIsLoading(false)
      return
    }

    toast.success('Cuchubal creado exitosamente')
    router.push(`/dashboard/cuchubal/${result.data?.id}`)
  }

  const cuotaPorPersona = montoTotal && numParticipantes 
    ? (parseFloat(montoTotal) / parseInt(numParticipantes)).toFixed(2)
    : '0.00'

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Crear Nuevo Cuchubal</h1>
          <p className="text-muted-foreground">Configura los detalles de tu grupo de ahorro</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <PiggyBank className="w-6 h-6 text-primary" />
            </div>
            <div>
              <CardTitle>Detalles del Cuchubal</CardTitle>
              <CardDescription>
                Define el nombre, monto y cantidad de participantes
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="nombre">Nombre del cuchubal</FieldLabel>
                <Input
                  id="nombre"
                  type="text"
                  placeholder="Ej: Cuchubal Familia Perez"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="montoTotal">Monto total ($)</FieldLabel>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="montoTotal"
                      type="number"
                      min="100"
                      step="100"
                      placeholder="10000"
                      value={montoTotal}
                      onChange={(e) => setMontoTotal(e.target.value)}
                      required
                      disabled={isLoading}
                      className="pl-9"
                    />
                  </div>
                </Field>

                <Field>
                  <FieldLabel htmlFor="numParticipantes">Participantes</FieldLabel>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="numParticipantes"
                      type="number"
                      min="2"
                      max="50"
                      placeholder="10"
                      value={numParticipantes}
                      onChange={(e) => setNumParticipantes(e.target.value)}
                      required
                      disabled={isLoading}
                      className="pl-9"
                    />
                  </div>
                </Field>
              </div>
            </FieldGroup>

            {montoTotal && numParticipantes && (
              <Card className="bg-muted/50">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Cuota por persona:</span>
                    <span className="text-xl font-bold text-primary">${cuotaPorPersona}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Cada participante pagara esta cantidad por turno
                  </p>
                </CardContent>
              </Card>
            )}

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="outline" asChild className="flex-1">
                <Link href="/dashboard">Cancelar</Link>
              </Button>
              <Button type="submit" className="flex-1" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Spinner className="mr-2" />
                    Creando...
                  </>
                ) : (
                  <>
                    <PiggyBank className="mr-2 h-4 w-4" />
                    Crear Cuchubal
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  )
}
