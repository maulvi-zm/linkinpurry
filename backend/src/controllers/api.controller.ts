import { OpenAPIHono } from '@hono/zod-openapi';
import { loginProtectedRouter, loginRouter } from './auth.controller';
import { profileRouter, updateProfileRouter } from './user.controller';

const unprotectedApiRouter = new OpenAPIHono();
unprotectedApiRouter.route('/', loginRouter);
unprotectedApiRouter.route('/', profileRouter);

const protectedApiRouter = new OpenAPIHono();
protectedApiRouter.route('/', loginProtectedRouter);
protectedApiRouter.route('/', updateProfileRouter)

export const apiRouter = new OpenAPIHono();
apiRouter.route('/', unprotectedApiRouter);
apiRouter.route('/', protectedApiRouter);
