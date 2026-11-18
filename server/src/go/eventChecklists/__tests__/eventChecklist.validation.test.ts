import { eventChecklistValidationSchema } from "../eventChecklist.validation";

jest.mock('@consus/node-core', () => ({
    ...jest.requireActual('@consus/node-core'),
    checkExists: jest.fn().mockReturnValue(() => {
    }),
}));

const pokemons = [{id: 1, description: '', shinyAvailable: true, shinyBoost: false}, {id: 'bulbasaur-costume'}];

const validEventChecklist = {
    key: 'go-fest-2026',
    name: 'GO Fest 2026',
    commons: {pokemons},
    biomes: [{name: 'Bosque', schedules: [['10:00', '12:00']], pokemons}],
    raids: [{level: 5, schedules: [], pokemons}],
    eggs: [{km: 7, pokemons}],
    unowns: {pokemons},
};

describe("EventChecklist Validation", () => {
    describe("eventChecklistValidationSchema", () => {
        it("should pass because is a valid eventChecklist for creation", () => {
            const validationResult = eventChecklistValidationSchema(true).validate(validEventChecklist, {abortEarly: false});
            expect(validationResult.error).toBeUndefined();
        });

        it('should has error because required field are not specified', () => {
            const validationResult = eventChecklistValidationSchema(true).validate({commons: {pokemons}}, {abortEarly: false});
            expect(validationResult).toHasJoiRequiredErrors(['key', 'name']);
        });

        it("should pass because is a valid eventChecklist for updating", () => {
            const validationResult = eventChecklistValidationSchema(false).validate({name: 'Otro nombre'}, {abortEarly: false});
            expect(validationResult.error).toBeUndefined();
        });

        it("should has error because a raid has no level", () => {
            const validationResult = eventChecklistValidationSchema(false).validate({raids: [{pokemons}]}, {abortEarly: false});
            expect(validationResult).toHasJoiError('raids.0.level', 'any.required');
        });
    });
});
