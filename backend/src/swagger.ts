import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Hono } from 'hono';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Documentation',
      version: '1.0.0',
    },
  },
  apis: ['./src/**/*.ts'],
};

const swaggerSpec = swaggerJSDoc(options);

export function setupSwagger(app: Hono) {
  app.get('/api-docs', async (c) => {
    const html = swaggerUi.generateHTML(swaggerSpec);
    return c.html(html);
  });

  app.get('/api-docs/swagger.json', async (c) => {
    return c.json(swaggerSpec);
  });
}