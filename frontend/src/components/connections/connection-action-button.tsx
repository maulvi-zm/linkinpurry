import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Check, X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { connectionService } from '@/services/connection.service'

interface ConnectionButtonProps {
    userId: string,
    handleDelete: (id: string) => void
}

export function ConnectionActionButtons({ userId, handleDelete }: ConnectionButtonProps) {
    const { toast } = useToast()
    const [isPending, setIsPending] = useState(false)
    const handleConnectionRequest = async (action: 'accept' | 'reject') => {
        try {
            setIsPending(true)
            const result = await connectionService.connectionAction(userId, action)

            if (result) {
                toast({
                    title: 'Success',
                    description: `Connection request ${action}ed successfully`,
                })

                handleDelete(userId)
            } else {
                throw new Error('Connection action failed')
            }
        } catch (error) {
            toast({
                title: 'Error',
                variant: 'destructive',
                description: (error as Error).message,
            })
        } finally {
            setIsPending(false)
        }
    }

    return (
        <div className="flex space-x-2">
            <Button variant='ghost' onClick={() => handleConnectionRequest('reject')} disabled={isPending} className="rounded-full">
                <X className="" />
            </Button>
            <Button variant='ghost' onClick={() => handleConnectionRequest('accept')} disabled={isPending} className="rounded-full">
                <Check className="" />
            </Button>
        </div >
    )
}
