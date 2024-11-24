import { OpenAPIHono } from '@hono/zod-openapi';
import { loginProtectedRouter, loginRouter, registerRouter } from './auth.controller';

const unprotectedApiRouter = new OpenAPIHono();
unprotectedApiRouter.route('/', loginRouter);
unprotectedApiRouter.route('/', registerRouter);

const protectedApiRouter = new OpenAPIHono();
protectedApiRouter.route('/', loginProtectedRouter);

export const apiRouter = new OpenAPIHono();
apiRouter.route('/', unprotectedApiRouter);
apiRouter.route('/', protectedApiRouter);
