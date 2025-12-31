import Redis from 'ioredis';

// Use a singleton pattern to avoid too many connections in serverless environment
// and during hot-reloads in development.
const getRedisClient = () => {
  if (global.redisClient) {
    return global.redisClient;
  }

  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  
  // In a real Vercel/Serverless environment, we'd rely on the connection string.
  // For simplicity, we just connect.
  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      if (times > 3) {
        return null;
      }
      return Math.min(times * 50, 2000);
    },
  });

  if (process.env.NODE_ENV !== 'production') {
    global.redisClient = client;
  }

  return client;
};

// Add typescript declaration for global
declare global {
  // eslint-disable-next-line no-var
  var redisClient: Redis | undefined;
}

export const redis = getRedisClient();
