import {ApiController, apiLogging} from "@consus/node-core";
import { MonthEventModel } from "./monthEvent.model";
import { monthEventMessages } from "./monthEvent.messages";
import {logger} from "../../core/logger";
import { NextFunction, Request, Response } from "express";

const getCurrentMonthEvents = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        
        // Get the first and last day of the current month
        const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
        const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
        
        const currentEvents = await MonthEventModel.find({
            $or: [
                // Events that start in the current month
                {
                    startDate: {
                        $gte: firstDayOfMonth,
                        $lte: lastDayOfMonth
                    }
                },
                // Events that end in the current month
                {
                    endDate: {
                        $gte: firstDayOfMonth,
                        $lte: lastDayOfMonth
                    }
                },
                // Events that span across the current month
                {
                    startDate: { $lte: firstDayOfMonth },
                    endDate: { $gte: lastDayOfMonth }
                }
            ]
        }).sort({ startDate: 1 });

        return res.json(currentEvents);
    } catch (error) {
        logger.error('Error fetching current month events:', error);
        return next(error);
    }
};

export const monthEventController: any = ApiController(MonthEventModel, {
    created: monthEventMessages.SAVE_SUCCESSFULLY,
    updated: monthEventMessages.UPDATED_SUCCESSFULLY,
    removed: monthEventMessages.REMOVED_SUCCESSFULLY,
    notFound: monthEventMessages.NOT_FOUND
});

// Override the 'all' method for the /current endpoint
monthEventController.current = getCurrentMonthEvents;
