import { Router, Request, Response } from 'express';

const apiRoutes = Router();

// API version 1 routes
apiRoutes.get('/', (req: Request, res: Response): void => {
  res.json({
    message: 'Welcome to Mi Parada API',
    version: '1.0.0',
    documentation: '/api/docs',
  });
});

// Health check for API
apiRoutes.get('/status', (req: Request, res: Response): void => {
  res.json({
    status: 'OK',
    message: 'Mi Parada API is running',
    timestamp: new Date().toISOString(),
  });
});

export { apiRoutes };