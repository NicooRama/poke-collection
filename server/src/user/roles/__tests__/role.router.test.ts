import {UserRouterTester} from "../../../test/utils/router.tester";
import {roleController} from "../role.controller";
import {closeAll} from "../../../test/utils/test.utils";

jest.mock('../role.controller', () => ({
    roleController: {
        find: jest.fn().mockImplementation((req, res, next) => {
            return res.json({});
        })
    }
}));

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

describe('role.router', () => {
    const baseUrl = '/api/user/roles';
    const exampleEntity = {
        userId: '1',
        role: 'admin'
    };
    const invalidCreateExampleEntity = {};
    const invalidUpdateExampleEntity = {};
    const controller = roleController;
    const validateOwnershipFunc = () => {
    };

    const tester = new UserRouterTester(baseUrl, {
        exampleEntity,
        invalidCreateExampleEntity,
        invalidUpdateExampleEntity,
        controller,
        validateOwnershipFunc,
    });

    beforeAll(() => {
    });

    afterAll(async () => {
        await closeAll();
    });

    describe('', () => {
        describe('get', () => {
            it('should return 401 because user is not logged in', async () => {
                await tester.testGetUnauthorized()
            });

            it('should return 200 and the user role', async () => {
                await tester.testGet()
            });
        })
    })
})
