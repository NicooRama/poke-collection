/**
 * Mongoose de mentira para los tests de routers: levantan toda la app, que define
 * todos los modelos y se conecta al arrancar, pero los controllers están mockeados
 * y no hace falta ninguna base. Uso:
 *
 *     jest.mock('mongoose', () => require('<ruta>/test/mocks/mongoose.mock').mongooseMock());
 */
export const mongooseMock = () => {
    class SchemaMock {
        static Types = {Mixed: {}, ObjectId: {}};
        public obj = {};

        constructor() {
        }

        index() { return this; }
        pre() { return this; }
        post() { return this; }
        set() { return this; }
        plugin() { return this; }
        method() { return this; }
        static() { return this; }
        virtual() { return {get: () => this, set: () => this}; }
    }

    const mock = {
        model: jest.fn().mockReturnThis(),
        Schema: SchemaMock,
        connect: jest.fn().mockResolvedValue({}),
        disconnect: jest.fn().mockResolvedValue(undefined),
        set: jest.fn(),
        connection: {on: jest.fn(), once: jest.fn(), readyState: 0},
        Types: {
            ObjectId: jest.fn().mockImplementation((id) => ({toString: () => id})),
        },
    };
    return {...mock, default: mock, __esModule: true};
};
