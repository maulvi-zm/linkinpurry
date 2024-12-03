import { Hook, OpenAPIHono, z } from '@hono/zod-openapi';
import { jwt, verify, sign } from 'hono/jwt';
import type { Context } from 'hono';
import type { RequestIdVariables } from 'hono/request-id';
import { JWTPayloadSchema } from '../types/auth.type';
import { getCookie, setCookie } from 'hono/cookie';
import { webcrypto } from 'node:crypto';

// Polyfill crypto for Node.js
if (!global.crypto) {
    global.crypto = webcrypto as any;
}

interface RouterVariables {
    user?: z.infer<typeof JWTPayloadSchema>;
}

// Define the default hook with explicit types
const defaultHook: Hook<any, RouterVariables, RequestIdVariables, Context> = (result, c) => {
    if (!result.success) {
        return c.json({ 
            success: false,
            message: 'Validation failed',
            errors: result.error.flatten() 
        }, 400);
    }
};

/**
 * Creates a basic router with no middleware
 * @returns OpenAPIHono instance
 */
export function createRouter() {
    const router = new OpenAPIHono<{
        Variables: RouterVariables & RequestIdVariables;
    }>({ defaultHook });

    // Add body parsing middleware
    router.use('*', async (c, next) => {
        try {
            await next();
        } catch (error) {
            console.error('Router error:', error);
            return c.json({ 
                success: false,
                message: 'Internal server error' 
            }, 500);
        }
    });

    return router;
}

/**
 * Creates a router with authentication middleware
 * For router that use this function, it will have user object in `c.var.user`
 * @returns OpenAPIHono instance with auth middleware
 */
export function createAuthRouter() {
    const authRouter = new OpenAPIHono<{
        Variables: {
            user: z.infer<typeof JWTPayloadSchema>;
            jwtPayload: any;
        } & RequestIdVariables;
    }>({ defaultHook });

    // Add error handling middleware
    authRouter.use('*', async (c, next) => {
        try {
            await next();
        } catch (error) {
            console.error('Auth router error:', error);
            if (error instanceof z.ZodError) {
                return c.json({ 
                    success: false,
                    message: 'Validation failed',
                    errors: error.flatten() 
                }, 400);
            }
            return c.json({ 
                success: false,
                message: 'Internal server error' 
            }, 500);
        }
    });

    // JWT middleware - only apply to protected routes
    authRouter.use('/protected/*', 
        jwt({
            secret: process.env.SECRET_KEY!,
            cookie: 'auth.access-cookie',
        }),
        async (c, next) => {
            try {
                const payload = JWTPayloadSchema.parse(c.var.jwtPayload);
                c.set('user', payload);
                await next();
            } catch (error) {
                return c.json({ 
                    success: false,
                    message: 'Invalid authentication token' 
                }, 401);
            }
        }
    );

    // Helper function to generate JWT token
    authRouter.use('*', async (c, next) => {
        c.set('generateToken', async (payload: z.infer<typeof JWTPayloadSchema>) => {
            const token = await sign(payload, process.env.SECRET_KEY!);
            setCookie(c, 'auth.access-cookie', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'Lax',
                path: '/',
            });
            return token;
        });
        await next();
    });

    return authRouter;
}

// Export helper type for routes that need token generation
export interface AuthContext extends Context {
    generateToken: (payload: z.infer<typeof JWTPayloadSchema>) => Promise<string>;
}