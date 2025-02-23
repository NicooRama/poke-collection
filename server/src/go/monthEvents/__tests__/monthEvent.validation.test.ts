import { monthEventValidationSchema } from "../monthEvent.validation";

jest.mock('@consus/node-core', () => ({
    ...jest.requireActual('@consus/node-core'),
    checkExists: jest.fn().mockReturnValue(() => {
    }),
}));

describe("MonthEvent Validation", () => {
    describe("monthEventValidationSchema", () => {
        it("should pass because is a valid monthEvent for creation", () => {
            const monthEvent = {
            };

            const validationSchema = monthEventValidationSchema(true);
            const validationResult = validationSchema.validate(monthEvent, {abortEarly: false});
            expect(validationResult.error).toBeUndefined();
        });

        it('should has error because required field are not specified', () => {
            const invalidMonthEvent = {
            }
            const validationSchema = monthEventValidationSchema(true);
            const validationResult = validationSchema.validate(invalidMonthEvent, {abortEarly: false});
            expect(validationResult).toHasJoiRequiredErrors([]);
        });

        it("should pass because is a valid monthEvent for updating", () => {
            const monthEvent = {
            };

            const validationSchema = monthEventValidationSchema(false);
            const validationResult = validationSchema.validate(monthEvent, {abortEarly: false});
            expect(validationResult.error).toBeUndefined();
        });
    });
});
