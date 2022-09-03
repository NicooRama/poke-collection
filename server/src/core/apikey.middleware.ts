import {
    apiKeyValidator as apiKeyValidatorCore,
} from '@consus/node-core';
import { config } from './config';

export const apiKeyValidator = apiKeyValidatorCore(config.apiKey)
