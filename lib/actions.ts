'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { CreateCuchubalForm } from './types'

export async function createCuchubal(formData: CreateCuchubalForm) {
  const supabase = await createClient()
  
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { error: 'No autenticado' }
  }

  const { data: cuchubal, error } = await supabase
    .from('cuchubales')
    .insert({
      nombre: formData.nombre,
      monto_total: formData.monto_total,
      id_creador: user.id,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  // Add creator as first member
  const { error: miembroError } = await supabase
    .from('miembros')
    .insert({
      id_cuchubal: cuchubal.id,
      id_usuario: user.id,
      turno_asignado: 1,
    })

  if (miembroError) {
    return { error: miembroError.message }
  }

  // Calculate cuota per member
  const cuotaPorMiembro = formData.monto_total / formData.num_participantes

  // Get the member we just created
  const { data: miembro } = await supabase
    .from('miembros')
    .select('id')
    .eq('id_cuchubal', cuchubal.id)
    .eq('id_usuario', user.id)
    .single()

  if (miembro) {
    // Create initial cuotas for the creator
    const cuotas = Array.from({ length: formData.num_participantes }, (_, i) => ({
      id_miembro: miembro.id,
      id_cuchubal: cuchubal.id,
      monto: cuotaPorMiembro,
      fecha_limite: new Date(Date.now() + (i + 1) * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      estado_pagado: false,
    }))

    await supabase.from('cuotas').insert(cuotas)
  }

  revalidatePath('/dashboard')
  return { data: cuchubal }
}

export async function getCuchubales() {
  const supabase = await createClient()
  
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { error: 'No autenticado', data: null }
  }

  const { data, error } = await supabase
    .from('cuchubales')
    .select(`
      *,
      miembros (
        id,
        id_usuario,
        turno_asignado,
        profile:profiles (
          id,
          full_name,
          email
        )
      )
    `)
    .order('created_at', { ascending: false })

  if (error) {
    return { error: error.message, data: null }
  }

  return { data, error: null }
}

export async function getCuchubalById(id: string) {
  const supabase = await createClient()
  
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { error: 'No autenticado', data: null }
  }

  const { data, error } = await supabase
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

  if (error) {
    return { error: error.message, data: null }
  }

  return { data, error: null }
}

export async function addMiembro(cuchubalId: string, email: string, turnoAsignado: number) {
  const supabase = await createClient()
  
  // Find user by email
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', email)
    .single()

  if (profileError || !profile) {
    return { error: 'Usuario no encontrado. El usuario debe estar registrado en el sistema.' }
  }

  // Check if already a member
  const { data: existingMember } = await supabase
    .from('miembros')
    .select('id')
    .eq('id_cuchubal', cuchubalId)
    .eq('id_usuario', profile.id)
    .single()

  if (existingMember) {
    return { error: 'El usuario ya es miembro de este cuchubal' }
  }

  // Add member
  const { data: miembro, error } = await supabase
    .from('miembros')
    .insert({
      id_cuchubal: cuchubalId,
      id_usuario: profile.id,
      turno_asignado: turnoAsignado,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  // Get cuchubal details for cuota calculation
  const { data: cuchubal } = await supabase
    .from('cuchubales')
    .select('monto_total')
    .eq('id', cuchubalId)
    .single()

  const { count: memberCount } = await supabase
    .from('miembros')
    .select('*', { count: 'exact', head: true })
    .eq('id_cuchubal', cuchubalId)

  if (cuchubal && memberCount) {
    const cuotaPorMiembro = cuchubal.monto_total / memberCount

    // Create cuotas for the new member
    const cuotas = Array.from({ length: memberCount }, (_, i) => ({
      id_miembro: miembro.id,
      id_cuchubal: cuchubalId,
      monto: cuotaPorMiembro,
      fecha_limite: new Date(Date.now() + (i + 1) * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      estado_pagado: false,
    }))

    await supabase.from('cuotas').insert(cuotas)
  }

  revalidatePath(`/dashboard/cuchubal/${cuchubalId}`)
  return { data: miembro }
}

export async function toggleCuotaPagada(cuotaId: string, cuchubalId: string) {
  const supabase = await createClient()
  
  // Get current state
  const { data: cuota } = await supabase
    .from('cuotas')
    .select('estado_pagado')
    .eq('id', cuotaId)
    .single()

  if (!cuota) {
    return { error: 'Cuota no encontrada' }
  }

  const { error } = await supabase
    .from('cuotas')
    .update({ estado_pagado: !cuota.estado_pagado })
    .eq('id', cuotaId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/dashboard/cuchubal/${cuchubalId}`)
  return { success: true }
}

export async function deleteCuchubal(id: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('cuchubales')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function removeMiembro(miembroId: string, cuchubalId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('miembros')
    .delete()
    .eq('id', miembroId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/dashboard/cuchubal/${cuchubalId}`)
  return { success: true }
}

export async function updateFechaMano(miembroId: string, fechaMano: string, cuchubalId: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('miembros')
    .update({ fecha_mano: fechaMano })
    .eq('id', miembroId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/dashboard/cuchubal/${cuchubalId}`)
  return { success: true }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
}
