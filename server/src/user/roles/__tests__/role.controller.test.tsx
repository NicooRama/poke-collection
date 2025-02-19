import {RoleService} from "../role.service";
import {roleController} from "../role.controller";

jest.mock('../role.service', () => ({
    RoleService: {
        find: jest.fn()
    }
}));

jest.mock('@consus/node-core', () => ({
    ...jest.requireActual('@consus/node-core'),
    ApiLogger: function () {
        return {
            info(){},
            error(){},
        }
    }
}))

describe('role.controller', () => {
    describe('find', () => {
        it('should call service find with user id and return user role', async () => {
            const req: any = {
                user: {
                    _id: '123'
                }
            };
            const res: any = {
                json: jest.fn()
            };
            const next = jest.fn();

            (RoleService.find as any).mockReturnValueOnce(Promise.resolve({
                userId: '123',
                role: 'admin'
            }));

            await roleController.find(req, res, next);
            expect(res.json).toBeCalledWith({
                userId: '123',
                role: 'admin'
            });
            expect(RoleService.find).toBeCalledWith('123');
        });
        it('should call next with error if service throws', async () => {
            const req: any = {
                user: {
                    _id: '123'
                }
            };
            const res: any = {
                json: jest.fn()
            };
            const next = jest.fn();
            const error = new Error('test error');
            (RoleService.find as any).mockRejectedValue(error)

            await roleController.find(req, res, next);
            expect(next).toBeCalledWith(error);
            expect(res.json).not.toBeCalled();
            expect(RoleService.find).toBeCalledWith('123');
        });
    })
});
