import { logger } from '../core/logger';
import { ApiCacheModel } from './apiCache.model';

export const getMongoCacheValue = async (key: string): Promise<any> => {
    try {
        const cached = await ApiCacheModel.findOne({ key }).lean();
        return cached ? cached.value : null;
    } catch (error) {
        logger.error('Mongo Cache Get Error:', error);
        return null;
    }
};

export const setMongoCacheValue = async (key: string, value: any): Promise<void> => {
    try {
        await ApiCacheModel.findOneAndUpdate(
            { key },
            { key, value },
            { upsert: true }
        );
    } catch (error) {
        logger.error('Mongo Cache Set Error:', error);
    }
};

export const deleteMongoCacheValue = async (key: string): Promise<void> => {
    try {
        await ApiCacheModel.deleteOne({ key });
    } catch (error) {
        logger.error('Mongo Cache Delete Error:', error);
    }
};
