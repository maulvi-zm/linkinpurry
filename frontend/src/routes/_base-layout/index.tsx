import { createFileRoute, Link } from '@tanstack/react-router'
import DotPattern from '@/components/ui/dot-pattern'
import { cn } from '@/lib/utils'
import Globe, { GLOBE_CONFIG } from '@/components/ui/globe'
import { useTheme } from '@/components/theme-handler/theme-provider'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/_base-layout/')({
    component: RouteComponent,
})

function RouteComponent() {
    const { theme } = useTheme()

    return (
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-lg">
            <div className='flex px-8 flex-col-reverse lg:flex-row justify-between items-center w-full'>
                <div className='w-full lg:w-1/2 text-left space-y-8'>
                    <p className="w-full z-10 whitespace-pre-wrap text-5xl font-medium tracking-tighter text-black dark:text-white">
                        Connect. Share. Growth.
                    </p>
                    <p>
                        Linkinpurry is your go-to platform to meet new people, foster meaningful connections, share your thoughts, and stay inspired. Whether you're building your professional network, catching up with friends, or simply exploring fresh ideas, Linkinpurry is designed to bring people closer together in ways that matter.
                    </p>
                    <Button>
                        <Link to='/feed'>
                            Explore Now
                        </Link>
                    </Button>
                </div>
                <Globe className="z-20 m-0 relative h-[40%] lg:h-full" config={
                    {
                        ...GLOBE_CONFIG,
                        dark: theme === 'dark' ? 1 : 0,
                    }
                } />
            </div>
            <DotPattern
                className={cn(
                    "[mask-image:radial-gradient(500px_circle_at_center,white,transparent)]", "translate-x-80"
                )}
            />
        </div >
    )
}
