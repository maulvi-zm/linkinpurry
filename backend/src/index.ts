import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import * as dotenv from 'dotenv';

dotenv.config(); 

const app = new Hono();
const port = parseInt(process.env.PORT || '3000', 10);

app.get('/', (c) => c.text('Hono + TypeScript Server'));

// Dummy endpoint
app.get('/api/dummy', (c) => c.json({ message: 'test this' }));

// Start the server
serve({
  fetch: app.fetch,
  port: port
}, (info) => {
  console.log(`[server]: Server is running at http://localhost:${port}`);
});

export default app;