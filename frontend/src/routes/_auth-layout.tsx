import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { ScrollArea } from '@/components/ui/scroll-area'
import Globe, { GLOBE_CONFIG } from '@/components/ui/globe'

export const Route = createFileRoute('/_auth-layout')({
    component: AuthLayout,
})

function AuthLayout() {
    return (
        <>
            <div className="md:hidden">
                <img
                    src="/examples/authentication-light.png"
                    width={1280}
                    height={843}
                    alt="Authentication"
                    className="block dark:hidden"
                />
                <img
                    src="/examples/authentication-dark.png"
                    width={1280}
                    height={843}
                    alt="Authentication"
                    className="hidden dark:block"
                />
            </div>
            <div className="container relative hidden h-[800px] flex-col items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
                <div className="relative hidden h-full flex-col justify-between bg-muted p-10 text-white dark:border-r lg:flex">
                    <div className="absolute inset-0 bg-zinc-900" />
                    <div className="relative z-20 flex items-center text-lg font-medium">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="mr-2 h-6 w-6"
                        >
                            <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />
                        </svg>
                        Acme Inc
                    </div>
                    <Globe className="z-20 -translate-y-12 relative h-[40%] lg:h-full" config={
                        {
                            ...GLOBE_CONFIG,
                            dark: 1,
                        }
                    } />
                    {/* <div className=" z-30 w-full h-1/2"> */}
                    {/*     <img src={purryImage} alt="Purry" className="w-full h-full z-30" /> */}
                    {/* </div> */}
                    <div className="relative z-20 ">
                        <blockquote className="space-y-2">
                            <p className="text-lg">
                                &ldquo;This library has saved me countless hours of work and
                                helped me deliver stunning designs to my clients faster than
                                ever before.&rdquo;
                            </p>
                            <footer className="text-sm">Sofia Davis</footer>
                        </blockquote>
                    </div>
                </div>
                <div className="lg:p-8 relative h-full w-full flex justify-center items-center">
                    <Link to="/" className="absolute top-8 right-16 dark:text-white text-black underline z-20">
                        Skip
                    </Link>
                    {/* <div className="flex w-full px-4 h-[calc(100vh-64px)] flex-col justify-center space-y-6 sm:w-[350px]"> */}
                    <ScrollArea className='h-[calc(100vh-64px)] w-full p-8 flex flex-col'>
                        <Outlet />
                    </ScrollArea>
                    {/* </div> */}
                </div>
            </div>
        </>
    )
}
