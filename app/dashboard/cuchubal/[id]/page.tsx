import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Users, Calendar, PiggyBank, DollarSign } from 'lucide-react'
import { AddMiembroForm } from '@/components/add-miembro-form'
import { MiembrosList } from '@/components/miembros-list'
import { DeleteCuchubalButton } from '@/components/delete-cuchubal-button'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function CuchubalDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: cuchubal, error } = await supabase
    .from('cuchubales')
    .select(`
      *,
      miembros (
        id,
        id_usuario,
        turno_asignado,
        fecha_mano,
        profile:profiles (
          id,
          full_name,
          email
        ),
        cuotas (
          id,
          monto,
          fecha_limite,
          estado_pagado
        )
      )
    `)
    .eq('id', id)
    .single()

  if (error || !cuchubal) {
    notFound()
  }

  const isCreador = cuchubal.id_creador === user?.id
  const miembrosCount = cuchubal.miembros?.length ?? 0
  const totalCuotas = cuchubal.miembros?.reduce(
    (acc: number, m: { cuotas?: { estado_pagado: boolean }[] }) => 
      acc + (m.cuotas?.length ?? 0), 
    0
  ) ?? 0
  const cuotasPagadas = cuchubal.miembros?.reduce(
    (acc: number, m: { cuotas?: { estado_pagado: boolean }[] }) => 
      acc + (m.cuotas?.filter((c: { estado_pagado: boolean }) => c.estado_pagado).length ?? 0), 
    0
  ) ?? 0
  const porcentajeProgreso = totalCuotas > 0 ? Math.round((cuotasPagadas / totalCuotas) * 100) : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold text-foreground">{cuchubal.nombre}</h1>
              <Badge variant={isCreador ? "default" : "secondary"}>
                {isCreador ? "Organizador" : "Miembro"}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              Creado el {new Date(cuchubal.created_at).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
        {isCreador && (
          <DeleteCuchubalButton cuchubalId={cuchubal.id} cuchubalName={cuchubal.nombre} />
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              Monto Total
            </CardDescription>
            <CardTitle className="text-2xl">${Number(cuchubal.monto_total).toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              Miembros
            </CardDescription>
            <CardTitle className="text-2xl">{miembrosCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Cuotas Pagadas
            </CardDescription>
            <CardTitle className="text-2xl">{cuotasPagadas}/{totalCuotas}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <PiggyBank className="h-3 w-3" />
              Progreso
            </CardDescription>
            <CardTitle className="text-2xl">{porcentajeProgreso}%</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all"
                style={{ width: `${porcentajeProgreso}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Members List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Miembros y Cuotas</CardTitle>
              <CardDescription>
                Lista de participantes con sus turnos y estado de pagos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MiembrosList 
                miembros={cuchubal.miembros ?? []} 
                cuchubalId={cuchubal.id}
                isCreador={isCreador}
                montoTotal={Number(cuchubal.monto_total)}
              />
            </CardContent>
          </Card>
        </div>

        {/* Add Member Form (only for creator) */}
        <div>
          {isCreador && (
            <AddMiembroForm 
              cuchubalId={cuchubal.id} 
              currentMembersCount={miembrosCount}
            />
          )}
          
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base">Informacion del Cuchubal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cuota por persona:</span>
                <span className="font-medium">
                  ${miembrosCount > 0 
                    ? (Number(cuchubal.monto_total) / miembrosCount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    : '0.00'
                  }
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total recaudado:</span>
                <span className="font-medium text-primary">
                  ${(cuotasPagadas * (miembrosCount > 0 ? Number(cuchubal.monto_total) / miembrosCount : 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
