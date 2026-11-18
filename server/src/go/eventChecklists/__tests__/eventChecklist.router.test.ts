import request from "supertest";
import app from "../../../app";
import {eventChecklistController} from "../eventChecklist.controller";
import {validateAdmin} from "../../../user/roles/role.middlewares";
import {ApiError} from "@consus/node-core";

jest.mock('mongoose', () => require('../../../test/mocks/mongoose.mock').mongooseMock());

jest.mock('../eventChecklist.controller', () => {
    const handler = () => jest.fn((req, res) => res.json({data: req.body}));
    return {
        eventChecklistController: {
            all: handler(), find: handler(), create: handler(), update: handler(), remove: handler(),
        },
    };
});

jest.mock('../eventChecklist.validation', () => ({
    ...jest.requireActual('../eventChecklist.validation'),
    checkEventChecklistExists: jest.fn((req, res, next) => next()),
}));

jest.mock('../../../user/roles/role.middlewares', () => ({
    validateAdmin: jest.fn((req, res, next) => next()),
}));

const BASE = '/poke-collection/api/go/event-checklist';
const AUTH = {Authorization: 'Bearer TOKEN'};
const valid = {key: 'go-fest-2026', name: 'GO Fest 2026', commons: {pokemons: [{id: 1}]}};
const controller = eventChecklistController as any;

describe('eventChecklist.router', () => {
    beforeEach(() => jest.clearAllMocks());

    it('GET sin token: 401', async () => {
        const response = await request(app).get(BASE);
        expect(response.statusCode).toBe(401);
        expect(controller.all).not.toHaveBeenCalled();
    });

    it('GET con token: lista, sin pedir admin', async () => {
        const response = await request(app).get(BASE).set(AUTH);
        expect(response.statusCode).toBe(200);
        expect(controller.all).toHaveBeenCalled();
        expect(validateAdmin).not.toHaveBeenCalled();
    });

    it('GET /:id con token: busca', async () => {
        const response = await request(app).get(`${BASE}/abc123`).set(AUTH);
        expect(response.statusCode).toBe(200);
        expect(controller.find).toHaveBeenCalled();
    });

    it('POST sin ser admin: 403', async () => {
        (validateAdmin as jest.Mock).mockImplementationOnce(
            (req, res, next) => next(new ApiError(403, 'user is not admin', 'Forbidden')),
        );
        const response = await request(app).post(BASE).set(AUTH).send(valid);
        expect(response.statusCode).toBe(403);
        expect(controller.create).not.toHaveBeenCalled();
    });

    it('POST con body inválido: 400', async () => {
        const response = await request(app).post(BASE).set(AUTH).send({name: 'Sin key'});
        expect(response.statusCode).toBe(400);
        expect(controller.create).not.toHaveBeenCalled();
    });

    it('POST admin válido: crea', async () => {
        const response = await request(app).post(BASE).set(AUTH).send(valid);
        expect(response.statusCode).toBe(200);
        expect(controller.create).toHaveBeenCalled();
    });

    it('PATCH admin válido: actualiza', async () => {
        const response = await request(app).patch(`${BASE}/abc123`).set(AUTH).send({name: 'Otro'});
        expect(response.statusCode).toBe(200);
        expect(controller.update).toHaveBeenCalled();
    });

    it('no tiene DELETE', async () => {
        await request(app).delete(`${BASE}/abc123`).set(AUTH);
        expect(controller.remove).not.toHaveBeenCalled();
    });
});
