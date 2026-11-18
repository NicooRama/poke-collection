import { monthEventMessages } from "../monthEvent.messages";

describe('monthEventMessages', () => {
   it('should has all messages', () => {
      expect(monthEventMessages).toEqual({
            SAVE_SUCCESSFULLY: 'Eventos del mes creado exitosamente',
            UPDATED_SUCCESSFULLY: 'Eventos del mes modificado exitosamente',
            REMOVED_SUCCESSFULLY: 'Eventos del mes eliminado exitosamente',
            NOT_FOUND: 'Eventos del mes no encontrado'
      })
   });
});
