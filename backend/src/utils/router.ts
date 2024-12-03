import { Hook, OpenAPIHono, z } from '@hono/zod-openapi';
import { jwt, verify } from 'hono/jwt';
import type { RequestIdVariables } from 'hono/request-id';
import { JWTPayloadSchema } from '../types/auth.type';
import { getCookie } from 'hono/cookie';

const defaultHook: Hook<any, any, any, any> = (result, c) => {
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
        Variables: {
            user?: z.infer<typeof JWTPayloadSchema>;
        } & RequestIdVariables;
    }>({ defaultHook });

    // Optional JWT middleware
    router.use(async (c, next) => {
        try {
            // Check if JWT cookie exists
            const token = getCookie(c, 'auth.access-cookie');

            if (token) {
                const payload = await verify(token, process.env.SECRET_KEY!);
                const user = JWTPayloadSchema.parse(payload);
                c.set('user', user);
            }

            await next();
        } catch {
            // If JWT verification fails, continue without setting user
            await next();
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
        } & RequestIdVariables;
    }>({ defaultHook });

    authRouter.use(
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

    // Set user middleware
    authRouter.use(async (c, next) => {
        const payload = JWTPayloadSchema.parse(c.var.jwtPayload);
        c.set('user', payload);
        await next();
    });

    return authRouter;
}

