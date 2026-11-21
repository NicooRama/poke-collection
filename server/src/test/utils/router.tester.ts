import app from "../../app";
import {createLoggedAgent} from "./test.utils";
import request from "supertest";
import {ApiError, bodyError, Invalid, parseQueryParams} from "@consus/node-core";
import {constants} from "http2";
import {validateAdmin} from "../../user/roles/role.middlewares";

export class UserRouterTester {
    static userId = '64bdee0c39a58a0d2ab7c77c';
    static agent = createLoggedAgent({userId: UserRouterTester.userId, username: "test@gmail.com"});
    builder;
    response;

    constructor(private baseUrl: string, private options: {
        exampleEntity: any,
        invalidCreateExampleEntity: any,
        invalidUpdateExampleEntity: any,
        controller: any,
        validateOwnershipFunc: any,
        expectedEntityCreated?: any
    }) {
        if(!options.expectedEntityCreated) {
            options.expectedEntityCreated = options.exampleEntity;
        }
    }

    private verb(verb: string, options: { loggedIn?: boolean, url?: string } = {loggedIn: true, url: ''}) {
        const finalUrl = this.baseUrl + (options.url || '');
        this.builder = options.loggedIn ? UserRouterTester.agent[verb](finalUrl) : request(app)[verb](finalUrl);
        return this;
    }

    public get(options: { loggedIn?: boolean, url?: string } = {loggedIn: true, url: ''}) {
        return this.verb('get', options);
    }

    public post(options: { loggedIn?: boolean, url?: string } = {loggedIn: true, url: ''}) {
        return this.verb('post', options);
    }

    public patch(options: { loggedIn?: boolean, url?: string } = {loggedIn: true, url: ''}) {
        return this.verb('patch', options);
    }

    public put(options: { loggedIn?: boolean, url?: string } = {loggedIn: true, url: ''}) {
        return this.verb('put', options);
    }

    public delete(options: { loggedIn?: boolean, url?: string } = {loggedIn: true, url: ''}) {
        return this.verb('delete', options);
    }

    public testCreationInvalidBody = async () => {
        const response = await this.builder.send(this.options.invalidCreateExampleEntity);
        expect(response.statusCode).toBe(400);
    }

    public testUpdateInvalidBody = async () => {
        const response = await this.builder.send(this.options.invalidUpdateExampleEntity);
        expect(response.statusCode).toBe(400);
    }

    public testValidBody = async (options: any = {
        userId: true,
        withMessage: true,
    }) => {
        const response = await this.builder.send(this.options.exampleEntity);
        expect(response.statusCode).toBe(200);
        const expectedEntity = {...this.options.expectedEntityCreated};
        if (options.userId) {
            expectedEntity.userId = UserRouterTester.userId;
        }
        expect(response.body.data).toEqual(expectedEntity);
        if(options.withMessage) {
            expect(response.body.message).toBeDefined();
        }
    }

    public sendValidBody = async () => {
        const response = await this.builder.send(this.options.exampleEntity);
        this.response = response;
        return this;
    }

    public exec = async () => {
        const response = await this.builder;
        this.response = response;
        return this;
    }

    public testUnauthorized = async () => {
        const response = await this.builder;
        expect(response.statusCode).toBe(401);
    };

    public testForbidden = async () => {
        const response = await this.builder;
        expect(response.statusCode).toBe(403);
    };

    public testEmptyArray = async () => {
        const response = await this.builder;
        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual([]);
    }

    public mockAllResponse = () => {
        this.options.controller.all.mockImplementation((req, res, next) => {
            res.json([this.options.exampleEntity])
        });
        return this;
    }

    public mockFindResponse = () => {
        this.options.controller.find.mockImplementation((req, res, next) => {
            res.json(this.options.exampleEntity)
        });
        return this;
    }

    public mockFindResponseWithNull = () => {
        this.options.controller.find.mockImplementation((req, res, next) => {
            res.json(null)
        });
        return this;
    }

    public mockValidateExistsWithError = (validateExistsFunction, propertyId) => {
        validateExistsFunction.mockImplementation((req, res, next) => {
            return next(bodyError(new Invalid(propertyId, 'is not exists')))
        });
        return this;
    }

    public mockValidateOwnershipWithError = () => {
        (this.options.validateOwnershipFunc as any).mockImplementation((req, res, next) => {
            return next(new ApiError(constants.HTTP_STATUS_UNAUTHORIZED, 'Unauthorized', 'You don\'t have the ownership of the element'));
        });
        return this;
    };

    public mockValidAdminWithError = () => {
        (validateAdmin as any).mockImplementationOnce((req, res, next) => {
            return next(new ApiError(403, 'user is not admin', "Forbidden"));
        });
        return this;
    }

    public mockValidateOwnership = () => {
        (this.options.validateOwnershipFunc as any).mockImplementation((req, res, next) => {
            return next();
        });
        return this;
    };

    public expectStatus = (status) => {
        expect(this.response.statusCode).toBe(status);
        return this;
    }

    public expectBody = (body) => {
        expect(this.response.body).toBe(body);
        return this;
    }

    public expectBodyEqual = (body) => {
        expect(this.response.body).toEqual(body);
        return this;
    }

    public expectValidateFunctionToBeCalled = (validateFunction) => {
        expect(validateFunction).toBeCalled();
        return this;
    }

    public testArrayWithElements = async (expectedElements) => {
        const response = await this.builder;
        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual(expectedElements);
    }

    public testGetUnauthorized = async (options = {url: ''}) => {
        await this.getInstance().get({loggedIn: false, url: options.url}).testUnauthorized();
    }

    public testPostUnauthorized = async (options = {url: ''}) => {
        return await this.getInstance().post({loggedIn: false, url: options.url}).testUnauthorized();
    }

    public testPostInvalidBody = async (options = {url: ''}) => {
        await this.getInstance().post({loggedIn: true, url: options.url}).testCreationInvalidBody();
    };

    public testPatchInvalidBody = async (options = {url: ''}) => {
        await this.getInstance().patch({
            loggedIn: true,
            url: `${options.url}/${this.options.exampleEntity._id}`
        }).testUpdateInvalidBody();
    };

    public testPostValidBody = async (options: any = {url: ''}, bodyOptions = {userId: true, withMessage: true} ) => {
        await this.getInstance().post({loggedIn: true, url: options.url}).testValidBody(bodyOptions);
    };

    public testValidateAdminError = async () => {
        expect(this.response.statusCode).toBe(403);
    }

    public testPostValidateAdminError = async (options: any = {url: ''}) => {
        await (await this.getInstance().mockValidAdminWithError().post({loggedIn: true, url: options.url})
            .send(this.options.exampleEntity)).testValidateAdminError();
    }

    public testDeleteValidateAdminError = async (options: any = {url: ''}) => {
        await (await this.getInstance().mockValidAdminWithError().delete({loggedIn: true, url: `${options.url}/${this.options.exampleEntity._id}`})
            .send()).testValidateAdminError();
    }

    public send = async (body?: any) => {
        const response = await this.builder.send(body);
        this.response = response;
        return this;
    }

    public testPatchValidBody = async (options = {url: ''}) => {
        await this.getInstance().mockValidateOwnership().patch({
                loggedIn: true,
                url: `/${options.url}/${this.options.exampleEntity._id}`
            }
        ).testValidBody();
    };

    public testGetByIdUnauthorized = async (options = {url: ''}) => {
        return await this.getInstance().get({
            loggedIn: false,
            url: `/${options.url}/${this.options.exampleEntity._id}`
        }).testUnauthorized();
        ;
    }

    public testPatchByIdUnauthorized = async (options = {url: ''}) => {
        return await this.getInstance().patch({
            loggedIn: false,
            url: `${options.url}/${this.options.exampleEntity._id}`
        }).testUnauthorized();
        ;
    }

    public testDeleteByIdUnauthorized = async (options = {url: ''}) => {
        return await this.getInstance().delete({
            loggedIn: false,
            url: `/${options.url}/${this.options.exampleEntity._id}`
        }).testUnauthorized();
        ;
    }

    public expectCallValidateOwnership = () => {
        expect(this.options.validateOwnershipFunc).toBeCalled()
        expect(this.response.statusCode).toBe(401)
        return this;
    }

    public testGetByIdWithValidateOwnershipError = async (options = {url: ''}) => {
        return (await this.getInstance()
                .mockValidateOwnershipWithError()
                .get({loggedIn: true, url: `/${options.url}/${this.options.exampleEntity._id}`})
                .exec()
        ).expectCallValidateOwnership()
    }

    public testPatchByIdWithValidateOwnershipError = async (options = {url: ''}) => {
        return (await this.getInstance()
                .mockValidateOwnershipWithError()
                .patch({loggedIn: true, url: `/${options.url}/${this.options.exampleEntity._id}`})
                .exec()
        ).expectCallValidateOwnership()
    }

    public testDeleteByIdWithValidateOwnershipError = async (options = {url: ''}) => {
        return (await this.getInstance()
                .mockValidateOwnershipWithError()
                .delete({loggedIn: true, url: `/${options.url}/${this.options.exampleEntity._id}`})
                .exec()
        ).expectCallValidateOwnership()
    }

    public testPostValidBodyWithUserIdAndMessage = async () => {
        await this.getInstance().post().testValidBody();
    }

    public testGetEmptyArray = async (options: any = {url: ''}) => {
        await this.getInstance().get({loggedIn: true, ...options}).testEmptyArray();
    }

    public testGetArrayWithOneElement = async (options: any = {url: ''}) => {
        await this.getInstance().get({loggedIn: true, ...options}).mockAllResponse().testArrayWithElements([this.options.exampleEntity]);
    };

    public testGetUseQueryParams = async (options: any = {url: ''}) => {
        await this.getInstance().get({loggedIn: true, ...options}).exec();
        expect(parseQueryParams).toHaveBeenCalled();
    };

    public testPostWithDependentEntityNotExists = async (validateExistsFunction, propertyId, options = {url: ''}) => {
        (await this.getInstance()
            .mockValidateExistsWithError(validateExistsFunction, propertyId)
            .post({loggedIn: true, url: options.url})
            .sendValidBody())
            .expectStatus(400)
            .expectValidateFunctionToBeCalled(validateExistsFunction);
    }

    public testPatchWithDependentEntityNotExists = async (validateExistsFunction, propertyId, options = {url: ''}) => {
        (await this.getInstance()
            .mockValidateExistsWithError(validateExistsFunction, propertyId)
            .patch({loggedIn: true, url: `/${options.url}/${this.options.exampleEntity._id}`})
            .sendValidBody())
            .expectStatus(400)
            .expectValidateFunctionToBeCalled(validateExistsFunction);
    }

    public testGetByIdNotFound = async (options = {url: ''}) => {
        (
            await this.getInstance()
                .mockFindResponseWithNull()
                .get({loggedIn: true, url: `/${options.url}/${this.options.exampleEntity._id}`})
                .exec()
        ).expectStatus(200).expectBody(null)
    }

    public testGetById = async (options = {url: ''}) => {
        (
            await this.getInstance()
                .mockFindResponse()
                .get({loggedIn: true, url: `/${options.url}/${this.options.exampleEntity._id}`})
                .exec()
        ).expectStatus(200).expectBodyEqual(this.options.exampleEntity)
    }
    public testGet = async (options = {url: ''}) => {
        (
            await this.getInstance()
                .mockFindResponse()
                .get({loggedIn: true, url: `/${options.url}`})
                .exec()
        ).expectStatus(200).expectBodyEqual(this.options.exampleEntity)
    }

    getInstance = () => {
        return new UserRouterTester(this.baseUrl, this.options);
    }
}
