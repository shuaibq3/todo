import { useState } from 'react';
import { Modal, TextInput, Textarea, Divider, Group, Button } from '@mantine/core';
import { updateTodo } from '../api';
import { CustomFieldsSection } from './CustomFieldsSection';
import { AttachmentsSection } from './AttachmentsSection';
import { SharingSection } from './SharingSection';
import { useAttachments, useCustomFields } from '../hooks/useTodoExtras';
import { useSharing } from '../hooks/useSharing';
import type { TodoDetails } from '../types/todo.types';

interface EditTodoModalProps {
  todo: TodoDetails | null;
  username: string | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
  onRefresh: () => Promise<void>;
}

export const EditTodoModal = ({ todo, username, onClose, onSaved, onRefresh }: EditTodoModalProps) => {
  const [editTitle, setEditTitle] = useState(todo?.title ?? '');
  const [editDescription, setEditDescription] = useState(todo?.description ?? '');

  // Sync local state when the todo changes
  if (todo && editTitle !== todo.title && editDescription !== todo.description) {
    setEditTitle(todo.title);
    setEditDescription(todo.description);
  }

  const isOwner = todo?.ownerId === username;

  const { isUploading, handleUpload, handleRemove, downloadAttachment } = useAttachments(todo, onRefresh);
  const { newFieldName, setNewFieldName, newFieldValue, setNewFieldValue, handleAdd, handleDelete } =
    useCustomFields(todo, onRefresh);
  const {
    shareUsername, setShareUsername, isSharing, shareError, shareSuccess,
    handleShare, handleUnshare,
  } = useSharing(todo, onRefresh, username);

  const handleSave = async () => {
    if (!todo) return;
    await updateTodo(todo.id, { title: editTitle, description: editDescription });
    await onSaved();
    onClose();
  };

  return (
    <Modal opened={!!todo} onClose={onClose} title="Task Detail" size="lg">
      {todo && (
        <>
          <TextInput
            label="Title" value={editTitle}
            onChange={e => setEditTitle(e.target.value)}
            readOnly={!isOwner}
          />
          <Textarea
            label="Description" mt="sm" minRows={3}
            value={editDescription}
            onChange={e => setEditDescription(e.target.value)}
            readOnly={!isOwner}
          />

          <Divider my="lg" label="Custom Fields" labelPosition="center" />
          <CustomFieldsSection
            customFields={todo.customFields}
            isOwner={isOwner}
            newFieldName={newFieldName}
            newFieldValue={newFieldValue}
            onFieldNameChange={setNewFieldName}
            onFieldValueChange={setNewFieldValue}
            onAdd={handleAdd}
            onDelete={handleDelete}
          />

          <Divider my="lg" label="Attachments" labelPosition="center" />
          <AttachmentsSection
            attachments={todo.attachments}
            isOwner={isOwner}
            isUploading={isUploading}
            onDownload={downloadAttachment}
            onRemove={handleRemove}
            onUpload={handleUpload}
          />

          {isOwner && (
            <>
              <Divider my="lg" label="Share Task" labelPosition="center" />
              <SharingSection
                sharedWith={todo.sharedWith}
                shareUsername={shareUsername}
                isSharing={isSharing}
                shareError={shareError}
                shareSuccess={shareSuccess}
                onShareUsernameChange={v => setShareUsername(v)}
                onShare={handleShare}
                onUnshare={handleUnshare}
              />
            </>
          )}

          <Divider my="lg" />
          <Group justify="flex-end">
            <Button variant="default" onClick={onClose}>
              {isOwner ? 'Cancel' : 'Close'}
            </Button>
            {isOwner && <Button onClick={handleSave}>Save Changes</Button>}
          </Group>
        </>
      )}
    </Modal>
  );
};
