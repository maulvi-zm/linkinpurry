import { useState } from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip'
import { UserPlus } from 'lucide-react'
import { Button } from '../ui/button'
import { useToast } from '@/hooks/use-toast'
import { connectionService } from '@/services/connection.service'
import { useAuth } from '@/hooks/use-auth'

interface ConnectionButtonProps {
    userId: number
}

export function ConnectionButton({ userId }: ConnectionButtonProps) {
    const { user } = useAuth()
    const { toast } = useToast()
    const [isPending, setIsPending] = useState(false)

    const sendConnectionRequest = async () => {
        try {
            setIsPending(true)
            const result = await connectionService.createConnectionRequest(userId.toString())

            if (result) {
                toast({
                    title: 'Success',
                    description: `Connection request sent successfully`,
                })
            } else {
                throw new Error('Connection request failed')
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

    if (user!.userId === userId.toString()) {
        return null
    }

    return (
        <TooltipProvider delayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button disabled={isPending} variant='ghost' onClick={sendConnectionRequest} className='p-2 m-0'>
                        <UserPlus className="h-full cursor-pointer scale-150" size={32} />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    Connect
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}

