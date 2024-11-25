import { Hook, OpenAPIHono, z } from '@hono/zod-openapi';
import { jwt } from 'hono/jwt';
import type { RequestIdVariables } from 'hono/request-id';
import { JWTPayloadSchema } from '../types/auth.type';

const defaultHook: Hook<any, any, any, any> = (result, c) => {
    if (!result.success) {
        return c.json({ errors: result.error.flatten() }, 400);
    }
};

/**
 * Creates a basic router with no middleware
 * @returns OpenAPIHono instance
 */
export function createRouter() {
    return new OpenAPIHono<{
        Variables: RequestIdVariables;
    }>({ defaultHook });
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

    // JWT Hono Middleware
    authRouter.use(
        jwt({
            secret: process.env.SECRET_KEY!,
            cookie: 'auth.access-cookie',
        }),
    );

    // Set user middleware
    authRouter.use(async (c, next) => {
        try {
            const payload = JWTPayloadSchema.parse(c.var.jwtPayload);
            c.set('user', payload);

            await next();
        } catch (error) {
            return c.json({
                success: false,
                message: 'Invalid token payload',
                body: {}
            }, 401);
        }
    });

    return authRouter;
}
