import { Paper, Stack, Title, Text, ActionIcon } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';
import type { Todo } from '../types/todo.types';

interface KanbanColumnProps {
  status: string;
  todos: Todo[];
  username: string | null;
  onDrop: (e: React.DragEvent, status: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onCardClick: (todo: Todo) => void;
  onDelete: (e: React.MouseEvent, id: string) => void;
}

export const KanbanColumn = ({
  status, todos, username,
  onDrop, onDragOver, onDragStart,
  onCardClick, onDelete,
}: KanbanColumnProps) => {
  const ownedTodos = todos.filter(t => t.status === status && t.ownerId === username);

  return (
    <Paper
      shadow="sm" p="md" withBorder
      style={{ minHeight: '600px', backgroundColor: 'var(--mantine-color-gray-0)' }}
      onDrop={e => onDrop(e, status)}
      onDragOver={onDragOver}
    >
      <Title order={4} tt="uppercase" mb="md" c="dimmed">
        {status} ({ownedTodos.length})
      </Title>
      <Stack gap="sm">
        {ownedTodos.map(t => (
          <Paper
            key={t.id} shadow="sm" p="sm" withBorder draggable
            onDragStart={e => onDragStart(e, t.id)}
            style={{ cursor: 'grab' }}
            onClick={() => onCardClick(t)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <Text fw={500}>{t.title}</Text>
                <Text size="xs" c="dimmed" lineClamp={2}>{t.description}</Text>
              </div>
              <ActionIcon color="red" variant="subtle" onClick={e => onDelete(e, t.id)} style={{ zIndex: 10 }}>
                <IconTrash size={16} />
              </ActionIcon>
            </div>
          </Paper>
        ))}
      </Stack>
    </Paper>
  );
};
