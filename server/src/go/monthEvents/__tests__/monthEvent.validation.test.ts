import { monthEventValidationSchema } from "../monthEvent.validation";
import { EventBonusType, EventType } from "../monthEvent.types";

const validMonthEvent = {
    name: 'Community Day de Bulbasaur',
    startDate: '2026-11-22T14:00:00.000Z',
    endDate: '2026-11-22T17:00:00.000Z',
    type: EventType.CommunityDay,
    pokemons: [{id: '1', description: 'Con movimiento exclusivo', shinyAvailable: true, shinyBoost: true}],
    bonuses: [{type: EventBonusType.Stardust, multiplier: 3}],
    raids: [{pokemon: {id: '2'}, level: 3}],
    eggs: [{pokemon: {id: '4'}, kms: 2}],
};

describe("MonthEvent Validation", () => {
    describe("monthEventValidationSchema", () => {
        it("should pass because is a valid monthEvent for creation", () => {
            const validationResult = monthEventValidationSchema(true).validate(validMonthEvent, {abortEarly: false});
            expect(validationResult.error).toBeUndefined();
        });

        it('should has error because required field are not specified', () => {
            const validationResult = monthEventValidationSchema(true).validate({pokemons: []}, {abortEarly: false});
            expect(validationResult).toHasJoiRequiredErrors(['name', 'startDate', 'endDate', 'type']);
        });

        it("should pass because is a valid monthEvent for updating", () => {
            const validationResult = monthEventValidationSchema(false).validate(validMonthEvent, {abortEarly: false});
            expect(validationResult.error).toBeUndefined();
        });

        it("should has error because the type is not a valid event type", () => {
            const validationResult = monthEventValidationSchema(true).validate({...validMonthEvent, type: 'party'}, {abortEarly: false});
            expect(validationResult).toHasJoiError('type', 'any.only');
        });

        it("should has error because the egg distance does not exist", () => {
            const validationResult = monthEventValidationSchema(true).validate({...validMonthEvent, eggs: [{pokemon: {id: '4'}, kms: 3}]}, {abortEarly: false});
            expect(validationResult).toHasJoiError('eggs.0.kms', 'any.only');
        });
    });
});
