import {pokemonValidationSchema} from "../pokemon.validation";

jest.mock('@consus/node-core', () => ({
    ...jest.requireActual('@consus/node-core'),
    checkExists: jest.fn().mockReturnValue(() => {
    }),
}));

describe("Pokemon Validation", () => {
    describe("pokemonValidationSchema", () => {
        it("should pass because is a valid pokemon for creation", () => {
            const pokemon = {
            };

            const validationSchema = pokemonValidationSchema(true);
            const validationResult = validationSchema.validate(pokemon, {abortEarly: false});
            expect(validationResult.error).toBeUndefined();
        });

        it('should has error because required field are not specified', () => {
            const invalidPokemon = {
            }
            const validationSchema = pokemonValidationSchema(true);
            const validationResult = validationSchema.validate(invalidPokemon, {abortEarly: false});
            expect(validationResult).toHasJoiRequiredErrors([]);
        });

        it("should pass because is a valid pokemon for updating", () => {
            const pokemon = {
            };

            const validationSchema = pokemonValidationSchema(false);
            const validationResult = validationSchema.validate(pokemon, {abortEarly: false});
            expect(validationResult.error).toBeUndefined();
        });
    });
});
