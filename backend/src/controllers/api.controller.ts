import { OpenAPIHono } from '@hono/zod-openapi';
import { loginProtectedRouter, loginRouter } from './auth.controller';
import { profileRouter, updateProfileRouter } from './user.controller';
import { connectionRouter, publicConnectionRouter } from './connection.controller';
import { protectedFeedRouter } from './feed.controller';
import { pushRouter } from './push.controller';
import { chatRouter } from './chat.controller';

const unprotectedApiRouter = new OpenAPIHono();
unprotectedApiRouter.route('/', loginRouter);
unprotectedApiRouter.route('/', profileRouter);
unprotectedApiRouter.route('/', publicConnectionRouter);

const protectedApiRouter = new OpenAPIHono();
protectedApiRouter.route('/', loginProtectedRouter);
protectedApiRouter.route('/', updateProfileRouter)
protectedApiRouter.route('/', connectionRouter)
protectedApiRouter.route('/', protectedFeedRouter)
protectedApiRouter.route('/', pushRouter);
protectedApiRouter.route('/', chatRouter);

export const apiRouter = new OpenAPIHono();
apiRouter.route('/', unprotectedApiRouter);
apiRouter.route('/', protectedApiRouter);
