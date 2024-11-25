import * as React from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createFileRoute, Link, useNavigate, redirect } from '@tanstack/react-router'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { authService } from '@/services/auth.service'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/use-auth'

export const Route = createFileRoute('/_auth-layout/login/')({
    beforeLoad: ({ context }) => {
        if (context.auth.isAuthenticated()) {
            throw redirect({ to: '/' });
        }
    },
    component: LoginForm,
})

const formSchema = z.object({
    identifier: z.string().min(2).max(50),
    password: z.string().min(8),
})

function LoginForm() {
    const navigate = useNavigate({ from: 'login' })
    const { updateAuthState } = useAuth()
    const { toast } = useToast()
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            identifier: "",
        },
    })

    const [isLoading, setIsLoading] = React.useState<boolean>(false)

    async function onSubmit(values: z.infer<typeof formSchema>) {
        console.log('Form submitted with values:', values); // Debug log
        setIsLoading(true)

        try {
            const _result = await authService.login(values);

            toast({
                title: "Success!",
                description: "You have been logged in successfully.",
            })

            updateAuthState()

            // Correct way to redirect
            navigate({ to: '/' });
        } catch (error) {
            console.error('Login error:', error); // Debug log

            // More specific error message based on the error
            const errorMessage = error instanceof Error
                ? error.message
                : "There was a problem with your request.";

            toast({
                variant: "destructive",
                title: "Login Failed",
                description: errorMessage,
            })
        } finally {
            setIsLoading(false)
        }

    }

    return (
        <div className='lg:mt-20 p-4'>
            <div className="flex flex-col space-y-2 text-center">
                <h1 className="text-2xl font-semibold tracking-tight">Login</h1>
                <p className="text-sm text-muted-foreground">
                    Enter your email below to login to your account
                </p>
            </div>
            <div className="grid gap-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        <FormField
                            control={form.control}
                            name="identifier"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Username</FormLabel>
                                    <FormControl>
                                        <Input placeholder="linkinpurry" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Password</FormLabel>
                                    <FormControl>
                                        <Input  {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" className='w-full'>Login</Button>
                    </form>
                </Form>            <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                            Don't have an account?
                        </span>
                    </div>
                </div>
                <Link to="/register" className="w-full">
                    <Button
                        variant="outline"
                        type="button"
                        disabled={isLoading}
                        className="w-full"
                    >
                        Sign Up
                    </Button>
                </Link>
            </div>
            <p className="px-8 text-center text-sm text-muted-foreground">
                By clicking Log In, you agree to our{' '}
                <Link
                    to="/terms"
                    className="underline underline-offset-4 hover:text-primary"
                >
                    Terms of Service
                </Link>{' '}
                and{' '}
                <Link
                    to="/privacy"
                    className="underline underline-offset-4 hover:text-primary"
                >
                    Privacy Policy
                </Link>
                .
            </p>
        </div >
    )
}
