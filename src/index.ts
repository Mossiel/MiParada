import dotenv from 'dotenv';
import { Server } from './server';

// Load environment variables
dotenv.config();

// Start the server
const server = new Server();
server.start();
