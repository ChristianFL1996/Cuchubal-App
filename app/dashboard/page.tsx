import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Empty } from '@/components/ui/empty'
import { Plus, Users, PiggyBank, Calendar, ArrowRight } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: cuchubales } = await supabase
    .from('cuchubales')
    .select(`
      *,
      miembros (
        id,
        id_usuario,
        turno_asignado,
        fecha_mano,
        cuotas (
          id,
          estado_pagado
        )
      )
    `)
    .order('created_at', { ascending: false })

  const stats = {
    total: cuchubales?.length ?? 0,
    asCreador: cuchubales?.filter(c => c.id_creador === user?.id).length ?? 0,
    asMiembro: cuchubales?.filter(c => c.id_creador !== user?.id).length ?? 0,
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Gestiona tus grupos de ahorro</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/cuchubal/new">
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Cuchubal
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Cuchubales</CardDescription>
            <CardTitle className="text-3xl">{stats.total}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-muted-foreground text-sm">
              <PiggyBank className="mr-1 h-4 w-4" />
              Grupos activos
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Como Organizador</CardDescription>
            <CardTitle className="text-3xl">{stats.asCreador}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-muted-foreground text-sm">
              <Users className="mr-1 h-4 w-4" />
              Grupos que administras
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Como Participante</CardDescription>
            <CardTitle className="text-3xl">{stats.asMiembro}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-muted-foreground text-sm">
              <Calendar className="mr-1 h-4 w-4" />
              Grupos donde participas
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cuchubales List */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">Mis Cuchubales</h2>
        
        {cuchubales && cuchubales.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cuchubales.map((cuchubal) => {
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
              const isCreador = cuchubal.id_creador === user?.id

              return (
                <Card key={cuchubal.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">{cuchubal.nombre}</CardTitle>
                        <CardDescription>
                          ${Number(cuchubal.monto_total).toLocaleString()} total
                        </CardDescription>
                      </div>
                      <Badge variant={isCreador ? "default" : "secondary"}>
                        {isCreador ? "Organizador" : "Miembro"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground flex items-center">
                        <Users className="mr-1 h-4 w-4" />
                        {miembrosCount} miembros
                      </span>
                      <span className="text-muted-foreground">
                        {cuotasPagadas}/{totalCuotas} cuotas
                      </span>
                    </div>
                    
                    {totalCuotas > 0 && (
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all"
                          style={{ width: `${(cuotasPagadas / totalCuotas) * 100}%` }}
                        />
                      </div>
                    )}
                    
                    <Button variant="outline" className="w-full" asChild>
                      <Link href={`/dashboard/cuchubal/${cuchubal.id}`}>
                        Ver detalles
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12">
              <Empty
                icon={<PiggyBank className="h-12 w-12" />}
                title="No tienes cuchubales"
                description="Crea tu primer cuchubal para comenzar a ahorrar en grupo"
              >
                <Button asChild>
                  <Link href="/dashboard/cuchubal/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Crear Cuchubal
                  </Link>
                </Button>
              </Empty>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
