import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface ConnectionButtonProps {
    userId: number
}

export function ConnectionButton({ userId }: ConnectionButtonProps) {
    const [isPending, setIsPending] = useState(false)

    const sendConnectionRequest = async () => {
        setIsPending(true)
        // Implement the logic to send a connection request
        // This could be an API call to your backend
        await new Promise(resolve => setTimeout(resolve, 1000)) // Simulating API call
        setIsPending(false)
        // Handle success or error
    }

    return (
        <Button onClick={sendConnectionRequest} disabled={isPending} className="w-24">
            {isPending ? 'Sending...' : 'Connect'}
        </Button>
    )
}

