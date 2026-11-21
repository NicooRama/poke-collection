import request from "supertest";
import app from "../../../app";
import {monthEventController} from "../monthEvent.controller";
import {validateAdmin} from "../../../user/roles/role.middlewares";
import {EventType} from "../monthEvent.types";
import {ApiError} from "@consus/node-core";

jest.mock('mongoose', () => require('../../../test/mocks/mongoose.mock').mongooseMock());

jest.mock('../monthEvent.controller', () => {
    const handler = () => jest.fn((req, res) => res.json({data: req.body}));
    return {
        monthEventController: {
            all: handler(), find: handler(), current: handler(), next: handler(),
            create: handler(), update: handler(), remove: handler(),
        },
    };
});

jest.mock('../../../user/roles/role.middlewares', () => ({
    validateAdmin: jest.fn((req, res, next) => next()),
}));

const BASE = '/poke-collection/api/go/month-events';
const AUTH = {Authorization: 'Bearer TOKEN'};
const validEvent = {
    name: 'Community Day',
    startDate: '2026-11-22T14:00:00.000Z',
    endDate: '2026-11-22T17:00:00.000Z',
    type: EventType.CommunityDay,
};
const controller = monthEventController as any;
const notAdmin = () => (validateAdmin as jest.Mock).mockImplementationOnce(
    (req, res, next) => next(new ApiError(403, 'user is not admin', 'Forbidden')),
);

describe('monthEvent.router', () => {
    beforeEach(() => jest.clearAllMocks());

    describe('lectura pública', () => {
        it.each([
            ['', 'all'],
            ['/current', 'current'],
            ['/next', 'next'],
            ['/abc123', 'find'],
        ])('GET %s responde sin token', async (path, handler) => {
            const response = await request(app).get(`${BASE}${path}`);
            expect(response.statusCode).toBe(200);
            expect(controller[handler]).toHaveBeenCalled();
        });
    });

    describe('escritura (solo admin)', () => {
        it('sin token: 401', async () => {
            const response = await request(app).post(BASE).send(validEvent);
            expect(response.statusCode).toBe(401);
            expect(controller.create).not.toHaveBeenCalled();
        });

        it('con token pero sin ser admin: 403', async () => {
            notAdmin();
            const response = await request(app).post(BASE).set(AUTH).send(validEvent);
            expect(response.statusCode).toBe(403);
            expect(controller.create).not.toHaveBeenCalled();
        });

        it('body inválido: 400', async () => {
            const response = await request(app).post(BASE).set(AUTH).send({name: 'Sin fechas'});
            expect(response.statusCode).toBe(400);
            expect(controller.create).not.toHaveBeenCalled();
        });

        it('admin con body válido: crea', async () => {
            const response = await request(app).post(BASE).set(AUTH).send(validEvent);
            expect(response.statusCode).toBe(200);
            expect(validateAdmin).toHaveBeenCalled();
            expect(controller.create).toHaveBeenCalled();
        });

        it('PATCH con un campo inválido: 400', async () => {
            const response = await request(app).patch(`${BASE}/abc123`).set(AUTH).send({type: 'party'});
            expect(response.statusCode).toBe(400);
            expect(controller.update).not.toHaveBeenCalled();
        });

        // El esquema de edición pide el evento completo (no hay PATCH parcial).
        it('PATCH válido: actualiza', async () => {
            const response = await request(app).patch(`${BASE}/abc123`).set(AUTH).send({...validEvent, name: 'Otro nombre'});
            expect(response.statusCode).toBe(200);
            expect(controller.update).toHaveBeenCalled();
        });

        it('DELETE sin ser admin: 403', async () => {
            notAdmin();
            const response = await request(app).delete(`${BASE}/abc123`).set(AUTH);
            expect(response.statusCode).toBe(403);
            expect(controller.remove).not.toHaveBeenCalled();
        });

        it('DELETE admin: borra', async () => {
            const response = await request(app).delete(`${BASE}/abc123`).set(AUTH);
            expect(response.statusCode).toBe(200);
            expect(controller.remove).toHaveBeenCalled();
        });
    });
});
