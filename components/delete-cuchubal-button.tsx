'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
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
import { Spinner } from '@/components/ui/spinner'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'
import { deleteCuchubal } from '@/lib/actions'

interface DeleteCuchubalButtonProps {
  cuchubalId: string
  cuchubalName: string
}

export function DeleteCuchubalButton({ cuchubalId, cuchubalName }: DeleteCuchubalButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  async function handleDelete() {
    setIsLoading(true)
    const result = await deleteCuchubal(cuchubalId)
    
    if (result.error) {
      toast.error('Error al eliminar cuchubal', {
        description: result.error,
      })
      setIsLoading(false)
      return
    }

    toast.success('Cuchubal eliminado')
    router.push('/dashboard')
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm">
          <Trash2 className="mr-2 h-4 w-4" />
          Eliminar
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar Cuchubal</AlertDialogTitle>
          <AlertDialogDescription>
            Estas seguro de que deseas eliminar <strong>{cuchubalName}</strong>? 
            Esta accion eliminara todos los miembros y cuotas asociadas. 
            Esta accion no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isLoading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isLoading ? (
              <>
                <Spinner className="mr-2" />
                Eliminando...
              </>
            ) : (
              'Eliminar Cuchubal'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
