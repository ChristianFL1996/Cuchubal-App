// Database types for Cuchubal App

export interface Profile {
  id: string
  email: string
  full_name: string | null
  created_at: string
}

export interface Cuchubal {
  id: string
  nombre: string
  monto_total: number
  id_creador: string
  created_at: string
}

export interface CuchubalWithDetails extends Cuchubal {
  miembros_count?: number
  cuotas_pagadas?: number
  cuotas_totales?: number
  creador?: Profile
}

export interface Miembro {
  id: string
  id_cuchubal: string
  id_usuario: string
  turno_asignado: number
  fecha_mano: string | null
  created_at: string
}

export interface MiembroWithProfile extends Miembro {
  profile?: Profile
  cuotas?: Cuota[]
}

export interface Cuota {
  id: string
  id_miembro: string
  id_cuchubal: string
  monto: number
  fecha_limite: string
  estado_pagado: boolean
  created_at: string
}

export interface CuotaWithMiembro extends Cuota {
  miembro?: MiembroWithProfile
}

// Form types
export interface CreateCuchubalForm {
  nombre: string
  monto_total: number
  num_participantes: number
}

export interface AddMiembroForm {
  email: string
  turno_asignado: number
}
