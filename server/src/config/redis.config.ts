import { logger } from '../core/logger';
import Redis from 'ioredis';
import { Result } from '@consus/node-core';
import { config } from '../core/config';
import { getMongoCacheValue, setMongoCacheValue, deleteMongoCacheValue } from './mongoCache.config';

let redisClient: Redis | null = null;

if(config.redis.cacheEnabled) {
    redisClient = new Redis({
        host: config.redis.host,
        port: config.redis.port,
        retryStrategy: (times) => {
            const delay = Math.min(times * 50, 2000);
            return delay;
        }
    });

    redisClient.on('error', (err) => {
        logger.error('Redis Client Error', { error: err });
    });

    redisClient.on('connect', () => {
        logger.info('Redis Client Connected', { action: 'REDIS_CONNECT', result: Result.SUCCESS });
    });
}

export const getCache = async (key: string): Promise<any> => {
    if (config.redis.cacheEnabled) {
        try {
            const data = await redisClient.get(key);
            if (data) return JSON.parse(data);
        } catch (error) {
            logger.error('Redis Get Error:', error);
        }
    }

    return getMongoCacheValue(key);
};

export const setCache = async (key: string, value: any, expireTime: number = 3600): Promise<void> => {
    if (config.redis.cacheEnabled) {
        try {
            await redisClient.set(key, JSON.stringify(value), 'EX', expireTime);
        } catch (error) {
            logger.error('Redis Set Error:', error);
        }
    }

    await setMongoCacheValue(key, value);
};

export const deleteCache = async (key: string): Promise<void> => {
    if (config.redis.cacheEnabled) {
        try {
            await redisClient.del(key);
        } catch (error) {
            logger.error('Redis Delete Error:', error);
        }
    }

    await deleteMongoCacheValue(key);
};

export const generateCacheKey = (prefix: string, params: any): string => {
    return `${prefix}:${JSON.stringify(params)}`;
};

export default redisClient; 