import { useState } from 'react';
import { shareTodo, unshareTodo } from '../api';
import type { TodoDetails } from '../types/todo.types';

export const useSharing = (editingTodo: TodoDetails | null, onRefresh: () => Promise<void>, username: string | null) => {
  const [shareUsername, setShareUsername] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState('');
  const [shareSuccess, setShareSuccess] = useState(false);

  const resetState = () => {
    setShareError('');
    setShareSuccess(false);
  };

  const handleShare = async () => {
    if (!editingTodo || !shareUsername) return;
    if (shareUsername === username) {
      setShareError('You cannot share a task with yourself');
      return;
    }

    setIsSharing(true);
    resetState();

    try {
      await shareTodo(editingTodo.id, shareUsername);
      setShareSuccess(true);
      setShareUsername('');
      await onRefresh();
    } catch (err: any) {
      if (err.response?.status === 404) setShareError('User not found');
      else if (err.response?.status === 400) setShareError(err.response.data.error);
      else setShareError('Failed to share todo');
    } finally {
      setIsSharing(false);
    }
  };

  const handleUnshare = async (shareUserId: string) => {
    if (!editingTodo) return;
    try {
      await unshareTodo(editingTodo.id, shareUserId);
      await onRefresh();
    } catch (err) {
      console.error('Failed to unshare', err);
    }
  };

  return {
    shareUsername, setShareUsername,
    isSharing, shareError, shareSuccess,
    handleShare, handleUnshare, resetState,
  };
};
