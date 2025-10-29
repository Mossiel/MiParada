import { Router, Request, Response } from 'express';
import { UserController } from '../controllers/UserController';
import { StopStationController } from '../controllers/StopStationController';
import { SyndicateController } from '../controllers/SyndicateController';
import { TimeController } from '../controllers/TimeController';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';
import { 
  validate, 
  userSchemas, 
  stopStationSchemas, 
  syndicateSchemas, 
  timeSchemas 
} from '../middleware/validation';

const apiRoutes = Router();

// Initialize controllers
const userController = new UserController();
const stopStationController = new StopStationController();
const syndicateController = new SyndicateController();
const timeController = new TimeController();

// API version 1 routes
apiRoutes.get('/', (req: Request, res: Response): void => {
  res.json({
    message: 'Welcome to Mi Parada API',
    version: '1.0.0',
    documentation: '/api/docs',
    endpoints: {
      users: '/api/users',
      stops: '/api/stops',
      syndicates: '/api/syndicates',
      times: '/api/times'
    }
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

// User routes
apiRoutes.post('/users/register', validate(userSchemas.register), userController.register);
apiRoutes.post('/users/login', validate(userSchemas.login), userController.login);
apiRoutes.get('/users/me', authenticate, userController.getCurrentUser);
apiRoutes.get('/users/:id', userController.getUserById);
apiRoutes.get('/users', userController.getAllUsers);
apiRoutes.put('/users/:id', authenticate, validate(userSchemas.update), userController.updateUser);
apiRoutes.delete('/users/:id', authenticate, userController.deleteUser);

// Stop Station routes
apiRoutes.post('/stops', authenticate, authorize('admin', 'moderator'), validate(stopStationSchemas.create), stopStationController.createStopStation);
apiRoutes.get('/stops/:id', stopStationController.getStopStationById);
apiRoutes.get('/stops', stopStationController.getAllStopStations);
apiRoutes.get('/stops/nearby', stopStationController.getNearbyStops);
apiRoutes.get('/stops/search', stopStationController.searchStops);
apiRoutes.put('/stops/:id', authenticate, authorize('admin', 'moderator'), validate(stopStationSchemas.update), stopStationController.updateStopStation);
apiRoutes.delete('/stops/:id', authenticate, authorize('admin'), stopStationController.deleteStopStation);
apiRoutes.patch('/stops/:id/toggle', authenticate, authorize('admin', 'moderator'), stopStationController.toggleStopStation);

// Syndicate routes
apiRoutes.post('/syndicates', authenticate, authorize('admin'), validate(syndicateSchemas.create), syndicateController.createSyndicate);
apiRoutes.get('/syndicates/:id', syndicateController.getSyndicateById);
apiRoutes.get('/syndicates', syndicateController.getAllSyndicates);
apiRoutes.get('/syndicates/search', syndicateController.searchSyndicates);
apiRoutes.put('/syndicates/:id', authenticate, authorize('admin'), validate(syndicateSchemas.update), syndicateController.updateSyndicate);
apiRoutes.delete('/syndicates/:id', authenticate, authorize('admin'), syndicateController.deleteSyndicate);
apiRoutes.patch('/syndicates/:id/toggle', authenticate, authorize('admin'), syndicateController.toggleSyndicate);

// Time/Schedule routes
apiRoutes.post('/times', authenticate, authorize('admin', 'moderator'), validate(timeSchemas.create), timeController.createTime);
apiRoutes.get('/times/:id', timeController.getTimeById);
apiRoutes.get('/times', timeController.getAllTimes);
apiRoutes.get('/times/station/:stationId', timeController.getTimesByStation);
apiRoutes.get('/times/syndicate/:syndicateId', timeController.getTimesBySyndicate);
apiRoutes.get('/times/route', timeController.getTimesByRoute);
apiRoutes.put('/times/:id', authenticate, authorize('admin', 'moderator'), validate(timeSchemas.update), timeController.updateTime);
apiRoutes.delete('/times/:id', authenticate, authorize('admin', 'moderator'), timeController.deleteTime);
apiRoutes.patch('/times/:id/toggle', authenticate, authorize('admin', 'moderator'), timeController.toggleTime);

export { apiRoutes };