import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Check, X } from 'lucide-react'

interface ConnectionButtonProps {
    userId: number
}

export function AcceptConnectionButtons({ userId }: ConnectionButtonProps) {
    const [isPending, setIsPending] = useState(false)

    const handleConnectionRequest = async (action: 'accept' | 'reject') => {
        setIsPending(true)
        // Implement the logic to send a connection request or reject
        // This could be an API call to your backend
        await new Promise(resolve => setTimeout(resolve, 1000)) // Simulating API call
        setIsPending(false)
        // Handle success or error based on action
    }

    return (
        <div className="flex space-x-2">
            <Button onClick={() => handleConnectionRequest('accept')} disabled={isPending} className="w-24">
                {isPending ? 'Sending...' : <><Check className="mr-2" /> Accept</>}
            </Button>
            <Button onClick={() => handleConnectionRequest('reject')} disabled={isPending} className="w-24">
                {isPending ? 'Sending...' : <><X className="mr-2" /> Reject</>}
            </Button>
        </div>
    )
}
