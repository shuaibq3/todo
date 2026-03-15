import { useEffect, useState } from 'react';
import { Container, Title, Grid, Button } from '@mantine/core';
import { IconPlus, IconLogout } from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';
import { useTodos, useTodoDetails } from './hooks/useTodos';
import { KanbanColumn } from './components/KanbanColumn';
import { SharedWithMeColumn } from './components/SharedWithMeColumn';
import { CreateTodoModal } from './components/CreateTodoModal';
import { EditTodoModal } from './components/EditTodoModal';

const STATUSES = ['todo', 'doing', 'done', 'cancelled'];

export default function KanbanBoard() {
  const { logout, username } = useAuth();
  const { todos, loadTodos, handleCreate, handleDelete, handleDropStatus } = useTodos();
  const { editingTodo, openTodo, closeTodo, refreshTodo } = useTodoDetails();
  const [isCreateOpen, setCreateOpen] = useState(false);

  useEffect(() => { loadTodos(); }, []);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('todoId', id);
  };

  const handleDrop = async (e: React.DragEvent, status: string) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('todoId');
    if (id) await handleDropStatus(id, status);
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleCardDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await handleDelete(id);
  };

  return (
    <Container size="xl" mt="md">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <Title order={2}>Kanban Board</Title>
        <div>
          <Button leftSection={<IconPlus size={16} />} onClick={() => setCreateOpen(true)} mr="md">
            Add Todo
          </Button>
          <Button variant="light" color="red" leftSection={<IconLogout size={16} />} onClick={logout}>
            Logout
          </Button>
        </div>
      </div>

      <Grid>
        {STATUSES.map(status => (
          <Grid.Col span={2.4} key={status}>
            <KanbanColumn
              status={status}
              todos={todos}
              username={username}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragStart={handleDragStart}
              onCardClick={openTodo}
              onDelete={handleCardDelete}
            />
          </Grid.Col>
        ))}
        <Grid.Col span={2.4}>
          <SharedWithMeColumn todos={todos} username={username} onCardClick={openTodo} />
        </Grid.Col>
      </Grid>

      <CreateTodoModal
        opened={isCreateOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreate}
      />

      <EditTodoModal
        todo={editingTodo}
        username={username}
        onClose={closeTodo}
        onSaved={loadTodos}
        onRefresh={refreshTodo}
      />
    </Container>
  );
}
