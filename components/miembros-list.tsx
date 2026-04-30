'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Empty } from '@/components/ui/empty'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'
import { Users, Trash2, Calendar, Check, X } from 'lucide-react'
import { toggleCuotaPagada, removeMiembro, updateFechaMano } from '@/lib/actions'
import { Input } from '@/components/ui/input'

interface Profile {
  id: string
  full_name: string | null
  email: string
}

interface Cuota {
  id: string
  monto: number
  fecha_limite: string
  estado_pagado: boolean
}

interface Miembro {
  id: string
  id_usuario: string
  turno_asignado: number
  fecha_mano: string | null
  profile: Profile
  cuotas: Cuota[]
}

interface MiembrosListProps {
  miembros: Miembro[]
  cuchubalId: string
  isCreador: boolean
  montoTotal: number
}

export function MiembrosList({ miembros, cuchubalId, isCreador, montoTotal }: MiembrosListProps) {
  const [loadingCuota, setLoadingCuota] = useState<string | null>(null)
  const [loadingMiembro, setLoadingMiembro] = useState<string | null>(null)

  const cuotaPorPersona = miembros.length > 0 ? montoTotal / miembros.length : 0

  async function handleToggleCuota(cuotaId: string) {
    setLoadingCuota(cuotaId)
    const result = await toggleCuotaPagada(cuotaId, cuchubalId)
    if (result.error) {
      toast.error('Error al actualizar cuota', { description: result.error })
    }
    setLoadingCuota(null)
  }

  async function handleRemoveMiembro(miembroId: string) {
    setLoadingMiembro(miembroId)
    const result = await removeMiembro(miembroId, cuchubalId)
    if (result.error) {
      toast.error('Error al eliminar miembro', { description: result.error })
    } else {
      toast.success('Miembro eliminado')
    }
    setLoadingMiembro(null)
  }

  async function handleUpdateFechaMano(miembroId: string, fecha: string) {
    const result = await updateFechaMano(miembroId, fecha, cuchubalId)
    if (result.error) {
      toast.error('Error al actualizar fecha', { description: result.error })
    } else {
      toast.success('Fecha de mano actualizada')
    }
  }

  if (miembros.length === 0) {
    return (
      <Empty
        icon={<Users className="h-10 w-10" />}
        title="Sin miembros"
        description="Agrega miembros para comenzar el cuchubal"
      />
    )
  }

  const sortedMiembros = [...miembros].sort((a, b) => a.turno_asignado - b.turno_asignado)

  return (
    <Accordion type="single" collapsible className="w-full">
      {sortedMiembros.map((miembro) => {
        const cuotasPagadas = miembro.cuotas?.filter(c => c.estado_pagado).length ?? 0
        const totalCuotas = miembro.cuotas?.length ?? 0

        return (
          <AccordionItem key={miembro.id} value={miembro.id}>
            <AccordionTrigger className="hover:no-underline">
              <div className="flex items-center gap-3 text-left flex-1">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                  {miembro.turno_asignado}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">
                    {miembro.profile?.full_name ?? miembro.profile?.email ?? 'Usuario'}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {miembro.profile?.email}
                  </p>
                </div>
                <Badge variant={cuotasPagadas === totalCuotas && totalCuotas > 0 ? "default" : "secondary"}>
                  {cuotasPagadas}/{totalCuotas}
                </Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 pt-2">
                {/* Fecha de mano */}
                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Fecha de mano:</span>
                  {isCreador ? (
                    <Input
                      type="date"
                      defaultValue={miembro.fecha_mano ?? ''}
                      onChange={(e) => handleUpdateFechaMano(miembro.id, e.target.value)}
                      className="h-8 w-auto"
                    />
                  ) : (
                    <span className="text-sm font-medium">
                      {miembro.fecha_mano 
                        ? new Date(miembro.fecha_mano).toLocaleDateString('es-ES')
                        : 'No asignada'
                      }
                    </span>
                  )}
                </div>

                {/* Cuotas */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Cuotas (${cuotaPorPersona.toFixed(2)} c/u)</p>
                  {miembro.cuotas && miembro.cuotas.length > 0 ? (
                    <div className="grid gap-2">
                      {miembro.cuotas.map((cuota, index) => (
                        <div
                          key={cuota.id}
                          className={`flex items-center justify-between p-2 rounded-lg border ${
                            cuota.estado_pagado ? 'bg-primary/5 border-primary/20' : 'bg-background'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Checkbox
                              checked={cuota.estado_pagado}
                              onCheckedChange={() => handleToggleCuota(cuota.id)}
                              disabled={loadingCuota === cuota.id || !isCreador}
                            />
                            <span className="text-sm">
                              Cuota {index + 1}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {new Date(cuota.fecha_limite).toLocaleDateString('es-ES')}
                            </span>
                            {cuota.estado_pagado ? (
                              <Check className="h-4 w-4 text-primary" />
                            ) : (
                              <X className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Sin cuotas asignadas</p>
                  )}
                </div>

                {/* Remove member button */}
                {isCreador && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        className="w-full"
                        disabled={loadingMiembro === miembro.id}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar miembro
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Eliminar miembro</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta accion eliminara a {miembro.profile?.full_name ?? 'este usuario'} del cuchubal
                          junto con todas sus cuotas. Esta accion no se puede deshacer.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleRemoveMiembro(miembro.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Eliminar
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}
