// src/config/database.config.ts
import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  url: process.env.DATABASE_URL,
  testUrl: process.env.TEST_DATABASE_URL,
  logLevel: process.env.DATABASE_LOG_LEVEL || 'warn',
  schema: process.env.DATABASE_SCHEMA || 'public',

  // PostgreSQL connection pool settings
  pool: {
    // Connection limit (parsed from DATABASE_URL or defaults)
    connectionLimit: parseInt(process.env.DATABASE_POOL_SIZE || '10', 10),
    // Pool timeout in seconds
    poolTimeout: parseInt(process.env.DATABASE_POOL_TIMEOUT || '30', 10),
    // Connection timeout in seconds
    connectTimeout: parseInt(process.env.DATABASE_CONNECT_TIMEOUT || '10', 10),
  },

  // SSL settings for production
  ssl: {
    enabled: process.env.DATABASE_SSL === 'true',
    rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false',
  },
}));
