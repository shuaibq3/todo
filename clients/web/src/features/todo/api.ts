import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

import type { Todo } from '@todo/common';

export const getTodos = async (): Promise<Todo[]> => {
  const res = await api.get(`/todo`);
  return res.data;
};

export const getTodoDetails = async (id: string): Promise<Todo> => {
  const res = await api.get(`/todo/${id}`);
  return res.data;
};

export const createTodo = async (todo: Partial<Todo>): Promise<Todo> => {
  const res = await api.post(`/todo`, todo);
  return res.data;
};

export const updateTodo = async (id: string, updates: Partial<Todo>): Promise<void> => {
  await api.put(`/todo/${id}`, updates);
};

export const updateTodoStatus = async (id: string, status: string): Promise<void> => {
  await api.put(`/todo/${id}`, { status });
};

export const deleteTodo = async (id: string): Promise<void> => {
  await api.delete(`/todo/${id}`);
};

export const shareTodo = async (id: string, userId: string): Promise<void> => {
  await api.post(`/todo/${id}/share`, { userId });
};

export const unshareTodo = async (id: string, userId: string): Promise<void> => {
  await api.delete(`/todo/${id}/share/${userId}`);
};

export const addCustomField = async (todoId: string, name: string, value: string): Promise<void> => {
  const res = await api.post(`/todo/${todoId}/custom-fields`, { name, value });
  return res.data;
};

export const removeCustomField = async (todoId: string, fieldId: number): Promise<void> => {
  await api.delete(`/todo/${todoId}/custom-fields/${fieldId}`);
};

export const uploadAttachment = async (todoId: string, file: File): Promise<void> => {
  const formData = new FormData();
  formData.append('file', file);
  await api.post(`/todo/${todoId}/attachment`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const removeAttachment = async (todoId: string, attachmentId: string): Promise<void> => {
  await api.delete(`/todo/${todoId}/attachment/${attachmentId}`);
};

export const getAttachmentUrl = async (attachmentId: string): Promise<string> => {
  const res = await api.get(`/attachment/${attachmentId}/sign`);
  return `${API_BASE}${res.data.signedUrl}`;
};
