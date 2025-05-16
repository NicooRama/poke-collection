import { validateBody } from "@consus/node-core";
import express from 'express';
import { userMonthEventController } from './userMonthEvent.controller';
import { updateUserMonthEventSchema } from './userMonthEvent.validation';

export const userMonthEventRouter = express.Router();

// userMonthEventRouter.get('/:monthEventId', userMonthEventController.find);
// userMonthEventRouter.patch('/:monthEventId', [validateBody(updateUserMonthEventSchema)], userMonthEventController.update);