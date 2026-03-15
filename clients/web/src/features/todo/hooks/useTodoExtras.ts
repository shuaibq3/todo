import { useState } from 'react';
import { uploadAttachment, removeAttachment, getAttachmentUrl, addCustomField, removeCustomField } from '../api';
import type { TodoDetails } from '../types/todo.types';

export const useAttachments = (editingTodo: TodoDetails | null, onRefresh: () => Promise<void>) => {
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (file: File | null) => {
    if (!editingTodo || !file) return;
    setIsUploading(true);
    try {
      await uploadAttachment(editingTodo.id, file);
      await onRefresh();
    } catch (err) {
      console.error('Failed to upload', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = async (attachmentId: string) => {
    if (!editingTodo) return;
    try {
      await removeAttachment(editingTodo.id, attachmentId);
      await onRefresh();
    } catch (err) {
      console.error('Failed to remove attachment', err);
    }
  };

  const downloadAttachment = async (attachmentId: string) => {
    try {
      const url = await getAttachmentUrl(attachmentId);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', '');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Failed to resolve signed url', err);
    }
  };

  return { isUploading, handleUpload, handleRemove, downloadAttachment };
};

export const useCustomFields = (editingTodo: TodoDetails | null, onRefresh: () => Promise<void>) => {
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');

  const handleAdd = async () => {
    if (!editingTodo || !newFieldName || !newFieldValue) return;
    await addCustomField(editingTodo.id, newFieldName, newFieldValue);
    setNewFieldName('');
    setNewFieldValue('');
    await onRefresh();
  };

  const handleDelete = async (fieldId: number) => {
    if (!editingTodo) return;
    await removeCustomField(editingTodo.id, fieldId);
    await onRefresh();
  };

  return { newFieldName, setNewFieldName, newFieldValue, setNewFieldValue, handleAdd, handleDelete };
};
