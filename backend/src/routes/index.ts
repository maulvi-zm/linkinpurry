import { Hono } from 'hono';
import { apiRouter } from './apiRouter';

const router = new Hono();

router.route('/api', apiRouter);

export { router };