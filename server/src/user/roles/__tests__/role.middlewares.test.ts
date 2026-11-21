import {RoleService} from "../role.service";
import {validateAdmin} from "../role.middlewares";
import {ApiError} from "@consus/node-core";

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
describe('role.middlewares', () => {
    it('should pass because user is admin', async () => {
        const req: any = {
            user: {
                _id: '123'
            }
        }
        const res: any = {}
        const next = jest.fn();
        (RoleService.find as any).mockResolvedValueOnce({
            userId: '123',
            role: 'admin'
        })
        await validateAdmin(req, res, next);
        expect(next).toBeCalledWith();
    });

    it('should throw forbidden because user is not admin', async () => {
        const req: any = {
            user: {
                _id: '123'
            }
        }
        const res: any = {}
        const next = jest.fn();
        (RoleService.find as any).mockResolvedValueOnce({
            userId: '123',
            role: 'client'
        });

        await validateAdmin(req, res, next);
        expect(next).toBeCalledWith(new ApiError(403, 'user is not admin', "Forbidden"));
    });

    it('should throw forbidden because user has no role saved', async () => {
        const req: any = {user: {_id: '123'}};
        const next = jest.fn();
        (RoleService.find as any).mockResolvedValueOnce(null);

        await validateAdmin(req, {} as any, next);
        expect(next).toBeCalledWith(new ApiError(403, 'user is not admin', "Forbidden"));
    });
})
