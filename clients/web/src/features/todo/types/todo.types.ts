import type { Todo, CustomField, Attachment } from '@todo/common';

export type { Todo, CustomField, Attachment };

export interface SharedUser {
  username: string;
  name: string;
}

export interface TodoDetails extends Todo {
  customFields: CustomField[];
  attachments: Attachment[];
  sharedWith: SharedUser[];
}
