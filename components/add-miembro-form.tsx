'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { toast } from 'sonner'
import { UserPlus } from 'lucide-react'
import { addMiembro } from '@/lib/actions'

interface AddMiembroFormProps {
  cuchubalId: string
  currentMembersCount: number
}

export function AddMiembroForm({ cuchubalId, currentMembersCount }: AddMiembroFormProps) {
  const [email, setEmail] = useState('')
  const [turno, setTurno] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)

    const result = await addMiembro(cuchubalId, email, parseInt(turno))

    if (result.error) {
      toast.error('Error al agregar miembro', {
        description: result.error,
      })
      setIsLoading(false)
      return
    }

    toast.success('Miembro agregado exitosamente')
    setEmail('')
    setTurno('')
    setIsLoading(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <UserPlus className="h-4 w-4" />
          Agregar Miembro
        </CardTitle>
        <CardDescription>
          Invita a un usuario registrado al cuchubal
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">Correo del usuario</FieldLabel>
              <Input
                id="email"
                type="email"
                placeholder="usuario@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="turno">Numero de turno</FieldLabel>
              <Input
                id="turno"
                type="number"
                min="1"
                placeholder={`Ej: ${currentMembersCount + 1}`}
                value={turno}
                onChange={(e) => setTurno(e.target.value)}
                required
                disabled={isLoading}
              />
            </Field>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Spinner className="mr-2" />
                  Agregando...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Agregar Miembro
                </>
              )}
            </Button>
          </FieldGroup>
        </CardContent>
      </form>
    </Card>
  )
}
