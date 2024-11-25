import { Inbox } from 'lucide-react'

export default function NoRequestsCard({ text }: { text: string }) {
    return (
        <div className="relative z-10 flex flex-col items-center">
            <div className="relative">
                <div className="absolute bg-slate-200 dark:bg-gray-500 w-16 h-16 rounded-full blur-xl"></div>
                <Inbox className="relative z-10 w-16 h-16 text-gray-200 dark:text-gray-500 mb-4" />
            </div>
            <h2 className="text-sm text-muted-foreground mt-4">{text}</h2>
        </div>
    )
}

