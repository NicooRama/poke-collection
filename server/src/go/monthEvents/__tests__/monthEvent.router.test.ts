import { monthEventController } from "../monthEvent.controller";
import {closeAll} from "../../test/utils/test.utils";
import {validateMonthEventOwnership} from "../monthEvent.validation";
import { monthEventMessages } from "../monthEvent.messages";
import {UserRouterTester} from "../../test/utils/router.tester";

jest.mock("@consus/node-core", () => {7
    const originalModule = jest.requireActual("@consus/node-core");

    return {
        ...originalModule,
        ApiController: jest.fn().mockReturnValue({
            all: jest.fn().mockImplementation((req, res, next) => {
                return res.json([]);
            }),
            find: jest.fn().mockImplementation(() => {
            }),
            create: jest.fn().mockImplementation((req,res,next) => {
            }),
            createMany: jest.fn().mockImplementation((req,res,next) => {
            }),
            update: jest.fn().mockImplementation(() => {
            }),
            remove: jest.fn().mockImplementation(() => {
            }),
        }),
        validateExists: jest.fn().mockReturnValue((req, res, next) => {
            return next();
        }),
        validateOwnership: jest.fn().mockReturnValue((req, res, next) => {
            return next();
        }),
        checkExists: jest.fn().mockReturnValue((req, res, next) => {
            return next();
        }),
    }
});

jest.mock('mongoose', () => (
    {
        model: jest.fn().mockReturnThis(),
        Schema: class SchemaMock { static Types = {Mixed: {}}; public obj = {}; constructor(){}},        connect: jest.fn(),
        disconnect: jest.fn(),
        Types: {
            ObjectId: jest.fn().mockImplementation((id) => ({toString: () => id})),
        }
    }
));

jest.mock("../monthEvent.validation", ()=>(
    {
        ...jest.requireActual("../monthEvent.validation"),
        __esModule: true,
        validateMonthEventOwnership: jest.fn().mockImplementation((req, res, next) => {
            return next();
        })
    }
))

jest.mock('../monthEvent.controller', () => (
    {
        monthEventController: {
            all: jest.fn().mockImplementation((req, res, next) => {
                return res.json([]);
            }),
            find: jest.fn().mockImplementation((req, res, next) => {
                return res.json({});
            }),
            create: jest.fn().mockImplementation((req, res, next) => {
                return res.json({data: req.body, message: monthEventMessages.SAVE_SUCCESSFULLY})
            }),
            createMany: jest.fn().mockImplementation((req, res, next) => {
                return res.json({data: req.body, message: monthEventMessages.SAVE_SUCCESSFULLY})
            }),
            update: jest.fn().mockImplementation((req, res, next) => {
                return res.json({data: req.body, message: monthEventMessages.UPDATED_SUCCESSFULLY})
            }),
            remove: jest.fn().mockImplementation((req, res, next) => {
                return res.json({data: {_id: req.params.id}});
            }),
        }
    }
));

describe("monthEvent.router", () => {
    const baseUrl = '/api/debts';
    const exampleEntity = {
    };
    const invalidCreateExampleEntity = {
    };
    const invalidUpdateExampleEntity = {
    };
    const controller = monthEventController;
    const validateOwnershipFunc = validateMonthEventOwnership;

    const tester = new UserRouterTester(baseUrl, {
        exampleEntity,
        invalidCreateExampleEntity,
        invalidUpdateExampleEntity,
        controller,
        validateOwnershipFunc,
    });

    beforeEach(() => {
        (validateOwnershipFunc as any).mockImplementation((req, res, next) => {
            return next();
        });
        controller.all.mockImplementation((req, res, next) => {
            return res.json([]);
        });
        controller.find.mockImplementation((req, res, next) => {
            return res.find([]);
        });
        controller.create.mockImplementation((req, res, next) => {
            return res.json({data: req.body, message: "Message"})
        })
        controller.createMany.mockImplementation((req, res, next) => {
            return res.json({data: req.body, message: "Message"})
        })
        controller.update.mockImplementation((req, res, next) => {
            return res.json({data: req.body, message: "Message"})
        })
        controller.remove.mockImplementation((req, res, next) => {
            return res.json({data: {_id: req.params.id}});
        })
    })

    beforeAll(() => {
    });

    afterAll(async () => {
        await closeAll();
    });

    describe('', () => {
        describe('get', () => {
            it('should response with 401 because user token is not present', async function () {
                await tester.testGetUnauthorized();
            });

            it('should response with 200 and empty array', async function () {
                await tester.testGetEmptyArray();
            });

            it('should response with 200 and array with one element', async () => {
                await tester.testGetArrayWithOneElement();
            });
        });

        describe('post', () => {
            it('should response with 401 because user token is not present', async function () {
                await tester.testPostUnauthorized();
            });

            it('should return 400 because body is invalid', async function () {
                await tester.testPostInvalidBody();
            });

            it('should return 200 , the created entity and the message because body is valid', async () => {
                await tester.testPostValidBody();
            });
        });
    });

    describe('/:id', () => {
        describe('get', () => {
            it('should response with 401 because user token is not present', async function () {
                await tester.testGetByIdUnauthorized();
            });

            it('should calls validate ownership', async function () {
                await tester.testGetByIdWithValidateOwnershipError();
            });

            it('should returns 200 and null because product config does not exist', async function () {
                await tester.testGetByIdNotFound();
            });

            it('should returns 200 and entity because product config exist', async function () {
                await tester.testGetById();
            });
        });

        describe('patch', () => {
            it('should response with 401 because user token is not present', async function () {
                await tester.testPatchByIdUnauthorized();
            });

            it('should calls validate ownership', async function () {
                await tester.testPatchByIdWithValidateOwnershipError();
            });

            it('should return 400 because body is invalid', async function () {
                await tester.testPatchInvalidBody();
            });

            it('should return 200, the updated entity and the message because body is valid', async () => {
                await tester.testPatchValidBody();
            });

        })

        describe('delete', () => {
            it('should response with 401 because user token is not present', async function () {
                await tester.testDeleteByIdUnauthorized();
            });

            it('should calls validate ownership', async function () {
                await tester.testDeleteByIdWithValidateOwnershipError();
            });
        })
    });
});
