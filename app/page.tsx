import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PiggyBank, Users, Calendar, CreditCard, Shield, ArrowRight } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <PiggyBank className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xl font-bold text-foreground">Cuchubal App</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Iniciar Sesion</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Registrarse</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-3xl">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
            <PiggyBank className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 text-balance">
            Gestiona tus Cuchubales de forma sencilla
          </h1>
          <p className="text-xl text-muted-foreground mb-8 text-pretty">
            Organiza grupos de ahorro colectivo, administra turnos y lleva el control de los pagos
            de cuotas en un solo lugar.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/auth/sign-up">
                Comenzar gratis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/auth/login">
                Ya tengo cuenta
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-muted/50">
        <div className="container mx-auto max-w-5xl">
          <h2 className="text-3xl font-bold text-center text-foreground mb-12">
            Todo lo que necesitas para tu cuchubal
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Gestion de Miembros</CardTitle>
                <CardDescription>
                  Agrega y administra los participantes de cada cuchubal facilmente
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center mb-2">
                  <Calendar className="w-6 h-6 text-accent-foreground" />
                </div>
                <CardTitle>Control de Turnos</CardTitle>
                <CardDescription>
                  Asigna turnos y fechas de mano a cada participante del grupo
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <CreditCard className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Seguimiento de Cuotas</CardTitle>
                <CardDescription>
                  Registra los pagos y visualiza el estado de las cuotas de cada miembro
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center mb-2">
                  <PiggyBank className="w-6 h-6 text-accent-foreground" />
                </div>
                <CardTitle>Multiples Cuchubales</CardTitle>
                <CardDescription>
                  Crea y administra varios grupos de ahorro al mismo tiempo
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Seguro y Confiable</CardTitle>
                <CardDescription>
                  Tus datos estan protegidos con autenticacion segura
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-primary text-primary-foreground">
              <CardHeader>
                <CardTitle className="text-primary-foreground">Comienza ahora</CardTitle>
                <CardDescription className="text-primary-foreground/80">
                  Registrate gratis y crea tu primer cuchubal en minutos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="secondary" asChild className="w-full">
                  <Link href="/auth/sign-up">Crear cuenta</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>2026 Cuchubal App. Sistema de ahorro colectivo.</p>
        </div>
      </footer>
    </div>
  )
}
