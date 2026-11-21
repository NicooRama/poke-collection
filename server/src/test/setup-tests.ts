    import Joi from "joi";

declare global {
    namespace jest {
        interface Matchers<R> {
            toHasJoiError(expectedPath: string, expectedError: string): CustomMatcherResult;
            toHasJoiErrors(expectedErrors: string[][]): CustomMatcherResult;
            toHasJoiRequiredErrors(requiredFields: string[]): CustomMatcherResult;
            toContainsJoiError(expectedPath: string, expectedError: string): CustomMatcherResult;
        }
    }
}

expect.extend({
    toHasJoiError(value: Joi.ValidationResult, expectedPath, expectedError) {
        const valuePath = value.error.details[0].path;
        const valueErrorType = value.error.details[0].type;
        const validPath = valuePath.join('.') === expectedPath;
        const validError =  valueErrorType === expectedError
        const pass = validPath && validError;
        return {
            pass,
            message: pass
                ? () => validPath ? `expected ${valuePath} not to be (${expectedPath})` : `expected ${valueErrorType} not to be (${expectedError})`
                : () => !validPath ? `expected ${valuePath} to be (${expectedPath})` : `expected ${valueErrorType} to be (${expectedError})`
        }
    },
    toHasJoiRequiredErrors(value: Joi.ValidationResult, requiredFields: string[]) {
        const details = value.error.details;
        const pass = details.length === requiredFields.length && details.every((error, index) => {
            return error.path.join('.') === requiredFields[index] && error.type === 'any.required';
        });

        const stringDetails = value.error.details.map((error) => `${error.path.join('.')}: ${error.type}`).join(', ');
        const expectedErrorsString = requiredFields.map((path) => `${path}: any.required`).join(', ');

        return {
            pass,
            message: pass ?
                () => `expected ${stringDetails} not to be ${expectedErrorsString}` : () => `expected ${stringDetails} to be ${expectedErrorsString}`
        }
    },
    toHasJoiErrors(value: Joi.ValidationResult, expectedErrors: string[][]) {
        const details = value.error.details;
        const pass = details.length === expectedErrors.length && details.every((error, index) => {
            const [path, errorType] = expectedErrors[index];
            return error.path.join('.') === path && error.type === errorType;
        });

        const stringDetails = value.error.details.map((error) => `${error.path.join('.')}: ${error.type}`).join(', ');
        const expectedErrorsString = expectedErrors.map(([path, errorType]) => `${path}: ${errorType}`).join(', ');

        return {
            pass,
            message: pass ?
                () => `expected ${stringDetails} not to be ${expectedErrorsString}` : () => `expected ${stringDetails} to be ${expectedErrorsString}`
        }
    },
    toContainsJoiError(value: Joi.ValidationResult, expectedPath, expectedError) {
        const pass = value.error.details.some((error) => {
           return error.path.join('.') === expectedPath && error.type === expectedError;
        });

        const stringDetails = value.error.details.map((error) => `${error.path.join('.')}: ${error.type}`).join(', ');

        return {
            pass,
            message: pass
                ? () => `expected ${stringDetails} not to contains (${expectedPath}: ${expectedError})`
                : () => `expected ${stringDetails} to contains (${expectedPath}: ${expectedError})`
        }
    },
})
