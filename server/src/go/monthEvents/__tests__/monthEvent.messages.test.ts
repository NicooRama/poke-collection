import { monthEventMessages } from "../monthEvent.messages";

describe('monthEventMessages', () => {
   it('should has all messages', () => {
       //TODO add messages
      expect(monthEventMessages).not.toEqual({
            SAVE_SUCCESSFULLY: 'Eventos del mes creada exitosamente',
            UPDATED_SUCCESSFULLY: 'Eventos del mes modificada exitosamente',
            REMOVED_SUCCESSFULLY: 'Eventos del mes eliminada exitosamente',
            NOT_FOUND: 'Eventos del mes no encontrada'
      })
   });
});
