import {MongoMemoryServer} from "mongodb-memory-server";
import mongoose from "mongoose";
import {RoleModel, RoleSchema} from "../role.model";
import {RoleService} from "../role.service";

describe('role.service', () => {
    let mongoServer: MongoMemoryServer;

    beforeAll(async () => {
        mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();

        await mongoose.connect(mongoUri, {});

        mongoose.model('Role', RoleSchema)
    });

    afterAll(async () => {
        await mongoose.disconnect();
        await mongoServer.stop();
    });

    beforeEach(async () => {
        await mongoose.model('Role').deleteMany({});
    });

    describe('find', () => {
        it('should return the role when user exists', async () => {
            const userId = '1';
            const role = 'admin';

            const createdRole = await new RoleModel({
                userId,
                role
            }).save();

            const expectedRole = {
                _id: createdRole._id,
                __v: 0,
                userId,
                role
            };

            const actualRole = await RoleService.find(userId);

            expect(actualRole).toEqual(expectedRole);
        });

        it('should return client role beacause user doesn\'t exists', async () => {
            const userId = 'no-existe';
            const actualRole = await RoleService.find(userId);

            expect(actualRole).toEqual({
                userId,
                role: 'client'
            });
        })
    })
})
