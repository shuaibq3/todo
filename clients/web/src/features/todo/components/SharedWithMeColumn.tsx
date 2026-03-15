import { Paper, Stack, Title, Badge, Text, Group } from '@mantine/core';
import type { Todo } from '../types/todo.types';

interface SharedWithMeColumnProps {
  todos: Todo[];
  username: string | null;
  onCardClick: (todo: Todo) => void;
}

export const SharedWithMeColumn = ({ todos, username, onCardClick }: SharedWithMeColumnProps) => {
  const sharedTodos = todos.filter(t => t.ownerId !== username);

  return (
    <Paper
      shadow="sm" p="md" withBorder
      style={{ minHeight: '600px', backgroundColor: 'var(--mantine-color-blue-0)' }}
    >
      <Title order={4} tt="uppercase" mb="md" c="blue">
        Shared With Me ({sharedTodos.length})
      </Title>
      <Stack gap="sm">
        {sharedTodos.map(t => (
          <Paper
            key={t.id} shadow="sm" p="sm" withBorder
            style={{ cursor: 'pointer' }}
            onClick={() => onCardClick(t)}
          >
            <Group justify="space-between" mb={4}>
              <Text fw={500}>{t.title}</Text>
              <Badge size="xs" variant="light">{t.status}</Badge>
            </Group>
            <Text size="xs" c="dimmed" lineClamp={2}>{t.description}</Text>
            <Text size="xs" mt="xs" c="blue" fw={500}>Owner: {t.ownerName}</Text>
          </Paper>
        ))}
      </Stack>
    </Paper>
  );
};
