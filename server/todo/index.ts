export * from './services/todo.service';
export * from './services/sharing.service';
export * from './services/custom-fields.service';

import * as todoService from './services/todo.service';
import * as sharingService from './services/sharing.service';
import * as customFieldsService from './services/custom-fields.service';
import { db } from '../database/factory';

export const getTodoDetails = async (todoId: string) => {
  const todo = await todoService.getTodoById(todoId);
  
  const [customFields, attachments, sharedWith] = await Promise.all([
    customFieldsService.getCustomFields(todoId),
    db.all(`
      SELECT a.path, a.metadata FROM attachments a
      JOIN todoAttachments ta ON a.path = ta.attachmentId
      WHERE ta.todoId = ?
    `, [todoId]),
    sharingService.getSharedWith(todoId)
  ]);

  return { ...todo, customFields, attachments, sharedWith };
};
