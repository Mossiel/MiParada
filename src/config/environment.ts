import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface Config {
  port: number;
  nodeEnv: string;
  jwtSecret: string;
  databaseUrl?: string | undefined;
  logLevel: string;
}

const config: Config = {
  port: parseInt(process.env['PORT'] || '3000', 10),
  nodeEnv: process.env['NODE_ENV'] || 'development',
  jwtSecret: process.env['JWT_SECRET'] || 'your-super-secret-key-change-in-production',
  databaseUrl: process.env['DATABASE_URL'],
  logLevel: process.env['LOG_LEVEL'] || 'info',
};

export { config };