import {ApiController, apiLogging} from "@consus/node-core";
import { MonthEventModel } from "./monthEvent.model";
import { monthEventMessages } from "./monthEvent.messages";
import {logger} from "../../core/logger";
import { NextFunction, Request, Response } from "express";

const getMonthEvents = async (monthOffset: number = 0) => {
    const now = new Date();
    const targetMonth = now.getMonth() + monthOffset;
    const targetYear = now.getFullYear() + Math.floor(targetMonth / 12);
    const normalizedMonth = targetMonth % 12;
    
    // Get the first and last day of the target month
    const firstDayOfMonth = new Date(targetYear, normalizedMonth, 0);
    const lastDayOfMonth = new Date(targetYear, normalizedMonth + 1, 1);
    
    return await MonthEventModel.find({
        $or: [
            // Events that start in the target month
            {
                startDate: {
                    $gte: firstDayOfMonth,
                    $lte: lastDayOfMonth
                }
            },
            // Events that end in the target month
            {
                endDate: {
                    $gte: firstDayOfMonth,
                    $lte: lastDayOfMonth
                }
            },
            // Events that span across the target month
            {
                startDate: { $lte: firstDayOfMonth },
                endDate: { $gte: lastDayOfMonth }
            }
        ]
    }).sort({ startDate: 1 });
};

const getCurrentMonthEvents = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const currentEvents = await getMonthEvents(0);
        return res.json(currentEvents);
    } catch (error) {
        logger.error('Error fetching current month events:', error);
        return next(error);
    }
};

const getNextMonthEvents = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const nextEvents = await getMonthEvents(1);
        return res.json(nextEvents);
    } catch (error) {
        logger.error('Error fetching next month events:', error);
        return next(error);
    }
};

export const monthEventController: any = ApiController(MonthEventModel, {
    created: monthEventMessages.SAVE_SUCCESSFULLY,
    updated: monthEventMessages.UPDATED_SUCCESSFULLY,
    removed: monthEventMessages.REMOVED_SUCCESSFULLY,
    notFound: monthEventMessages.NOT_FOUND
});

// Add both endpoints to the controller
monthEventController.current = getCurrentMonthEvents;
monthEventController.next = getNextMonthEvents;
