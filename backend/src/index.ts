import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import * as dotenv from 'dotenv';
import { setupSwagger } from './swagger';
import { router } from './routes';

dotenv.config();

const app = new Hono();
const port = parseInt(process.env.PORT || '3000', 10);

app.use('*', async (c, next) => {
  const { method } = c.req;
  const path = c.req.url;
  const params = new URLSearchParams(c.req.url.split('?')[1]);

  const start = performance.now();
  await next();
  const end = performance.now();
  console.log({
    path,
    params: Object.fromEntries(params),
    method,
    duration: end - start,
  });
});

app.route('/', router);
setupSwagger(app);

serve({
  fetch: app.fetch,
  port: port,
}, (info) => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});

export default app;