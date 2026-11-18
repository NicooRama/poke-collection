import { eventChecklistMessages } from "../eventChecklist.messages";

describe('eventChecklistMessages', () => {
   it('should has all messages', () => {
      expect(eventChecklistMessages).toEqual({
            SAVE_SUCCESSFULLY: 'Checklist de evento creado exitosamente',
            UPDATED_SUCCESSFULLY: 'Checklist de evento modificado exitosamente',
            REMOVED_SUCCESSFULLY: 'Checklist de evento eliminado exitosamente',
            NOT_FOUND: 'Checklist de evento no encontrado'
      })
   });
});
