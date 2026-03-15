import { useState } from 'react';
import { getTodos, createTodo, updateTodoStatus, deleteTodo, getTodoDetails } from '../api';
import type { Todo, TodoDetails } from '../types/todo.types';

export const useTodos = () => {
  const [todos, setTodos] = useState<Todo[]>([]);

  const loadTodos = async () => {
    try {
      const data = await getTodos();
      setTodos(data);
    } catch (err) {
      console.error('Failed to load todos', err);
    }
  };

  const handleCreate = async (title: string, description: string) => {
    if (!title) return;
    await createTodo({ title, description, status: 'todo' });
    await loadTodos();
  };

  const handleDelete = async (id: string) => {
    await deleteTodo(id);
    await loadTodos();
  };

  const handleDropStatus = async (id: string, status: string) => {
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, status } : t)));
    await updateTodoStatus(id, status);
    await loadTodos();
  };

  return { todos, loadTodos, handleCreate, handleDelete, handleDropStatus };
};

export const useTodoDetails = () => {
  const [editingTodo, setEditingTodo] = useState<TodoDetails | null>(null);

  const openTodo = async (todo: Todo) => {
    try {
      const details = await getTodoDetails(todo.id) as TodoDetails;
      setEditingTodo(details);
    } catch (err) {
      console.error('Failed to load todo details', err);
    }
  };

  const closeTodo = () => setEditingTodo(null);

  const refreshTodo = async () => {
    if (editingTodo) await openTodo(editingTodo);
  };

  return { editingTodo, openTodo, closeTodo, refreshTodo };
};
