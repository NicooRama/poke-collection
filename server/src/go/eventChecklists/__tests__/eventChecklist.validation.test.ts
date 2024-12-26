import { eventChecklistValidationSchema } from "../eventChecklist.validation";

jest.mock('@consus/node-core', () => ({
    ...jest.requireActual('@consus/node-core'),
    checkExists: jest.fn().mockReturnValue(() => {
    }),
}));

describe("EventChecklist Validation", () => {
    describe("eventChecklistValidationSchema", () => {
        it("should pass because is a valid eventChecklist for creation", () => {
            const eventChecklist = {
            };

            const validationSchema = eventChecklistValidationSchema(true);
            const validationResult = validationSchema.validate(eventChecklist, {abortEarly: false});
            expect(validationResult.error).toBeUndefined();
        });

        it('should has error because required field are not specified', () => {
            const invalidEventChecklist = {
            }
            const validationSchema = eventChecklistValidationSchema(true);
            const validationResult = validationSchema.validate(invalidEventChecklist, {abortEarly: false});
            expect(validationResult).toHasJoiRequiredErrors([]);
        });

        it("should pass because is a valid eventChecklist for updating", () => {
            const eventChecklist = {
            };

            const validationSchema = eventChecklistValidationSchema(false);
            const validationResult = validationSchema.validate(eventChecklist, {abortEarly: false});
            expect(validationResult.error).toBeUndefined();
        });
    });
});
