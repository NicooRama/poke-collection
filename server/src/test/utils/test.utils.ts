import app from '../../app';
import mongoose from 'mongoose';
import request from 'supertest';

/* En los tests la app no escucha en ningún puerto (ver app.ts): solo queda cerrar mongoose. */
export const closeAll = async (): Promise<void> => {
  await mongoose.disconnect();
};

/* Cualquier `Authorization` pasa: express-jwt está mockeado (__mocks__/express-jwt.ts). */
export const createLoggedAgent = (_user: {userId: string, username: string}) => {
  const agent = request.agent(app);
  agent.set('Authorization', `Bearer TOKEN`);
  return agent;
};
