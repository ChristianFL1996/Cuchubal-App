# Cuchubal App

Sistema de gestion de ahorro colectivo (cuchubales/tandas/vaquitas) desarrollado con Next.js 15 y Supabase.

## Descripcion

Cuchubal App es una aplicacion web que permite organizar y gestionar grupos de ahorro colectivo, conocidos como "cuchubales" en Centroamerica, "tandas" en Mexico, o "vaquitas" en otros paises latinoamericanos. La aplicacion facilita:

- Creacion y administracion de grupos de ahorro
- Gestion de miembros y turnos
- Seguimiento de pagos de cuotas
- Visualizacion del progreso del grupo

## Tecnologias

- **Framework**: Next.js 15 (App Router)
- **Base de datos**: Supabase (PostgreSQL)
- **Autenticacion**: Supabase Auth
- **Estilos**: Tailwind CSS
- **Componentes UI**: shadcn/ui
- **Lenguaje**: TypeScript

## Estructura del Proyecto

```
cuchubal-app/
├── app/
│   ├── auth/
│   │   ├── callback/route.ts      # Manejo de callback de autenticacion
│   │   ├── error/page.tsx         # Pagina de error de autenticacion
│   │   ├── login/page.tsx         # Pagina de inicio de sesion
│   │   ├── sign-up/page.tsx       # Pagina de registro
│   │   └── sign-up-success/page.tsx
│   ├── dashboard/
│   │   ├── cuchubal/
│   │   │   ├── [id]/page.tsx      # Detalle del cuchubal
│   │   │   └── new/page.tsx       # Crear nuevo cuchubal
│   │   ├── profile/page.tsx       # Perfil del usuario
│   │   ├── layout.tsx             # Layout del dashboard
│   │   └── page.tsx               # Dashboard principal
│   ├── layout.tsx
│   ├── page.tsx                   # Landing page
│   └── globals.css
├── components/
│   ├── ui/                        # Componentes shadcn/ui
│   ├── add-miembro-form.tsx
│   ├── dashboard-nav.tsx
│   ├── delete-cuchubal-button.tsx
│   └── miembros-list.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Cliente Supabase para browser
│   │   ├── middleware.ts          # Middleware de Supabase
│   │   └── server.ts              # Cliente Supabase para servidor
│   ├── actions.ts                 # Server Actions
│   ├── types.ts                   # Tipos TypeScript
│   └── utils.ts
└── middleware.ts                  # Middleware de Next.js
```

## Esquema de Base de Datos

### Tablas

#### profiles
Almacena la informacion de los usuarios.
```sql
- id: UUID (PK, FK -> auth.users)
- email: TEXT
- full_name: TEXT
- created_at: TIMESTAMPTZ
```

#### cuchubales
Almacena los grupos de ahorro.
```sql
- id: UUID (PK)
- nombre: TEXT
- monto_total: DECIMAL(10, 2)
- id_creador: UUID (FK -> profiles)
- created_at: TIMESTAMPTZ
```

#### miembros
Almacena los participantes de cada cuchubal.
```sql
- id: UUID (PK)
- id_cuchubal: UUID (FK -> cuchubales)
- id_usuario: UUID (FK -> profiles)
- turno_asignado: INTEGER
- fecha_mano: DATE
- created_at: TIMESTAMPTZ
```

#### cuotas
Almacena los pagos de cada miembro.
```sql
- id: UUID (PK)
- id_miembro: UUID (FK -> miembros)
- id_cuchubal: UUID (FK -> cuchubales)
- monto: DECIMAL(10, 2)
- fecha_limite: DATE
- estado_pagado: BOOLEAN
- created_at: TIMESTAMPTZ
```

### Diagrama de Relaciones

```
auth.users (Supabase)
     │
     └──► profiles (1:1)
              │
              ├──► cuchubales (1:N) [como creador]
              │         │
              │         └──► miembros (1:N)
              │                   │
              │                   └──► cuotas (1:N)
              │
              └──► miembros (1:N) [como participante]
```

## Instalacion

### Requisitos previos

- Node.js 18+
- pnpm (o npm/yarn)
- Cuenta de Supabase

### Pasos

1. Clona el repositorio:
```bash
git clone <url-del-repositorio>
cd cuchubal-app
```

2. Instala las dependencias:
```bash
pnpm install
```

3. Configura las variables de entorno:
```bash
cp .env.example .env.local
```

Edita `.env.local` con tus credenciales de Supabase:
```
NEXT_PUBLIC_SUPABASE_URL=tu-url-de-supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

4. Ejecuta el servidor de desarrollo:
```bash
pnpm dev
```

5. Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Despliegue en Vercel

1. Conecta tu repositorio de GitHub a Vercel
2. Configura las variables de entorno en Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Despliega el proyecto

## Funcionalidades

### Para Organizadores
- Crear nuevos cuchubales
- Agregar miembros por correo electronico
- Asignar turnos a cada participante
- Marcar cuotas como pagadas
- Establecer fechas de mano
- Eliminar miembros
- Eliminar cuchubales

### Para Participantes
- Ver los cuchubales donde participan
- Consultar su turno asignado
- Ver el estado de sus cuotas
- Visualizar el progreso del grupo

## Seguridad

La aplicacion implementa Row Level Security (RLS) en Supabase para garantizar que:
- Los usuarios solo pueden ver sus propios datos
- Solo los creadores pueden modificar sus cuchubales
- Las cuotas solo pueden ser marcadas por el organizador

## Licencia

MIT
