import { Stack, Group, Text, ActionIcon, TextInput, Button } from '@mantine/core';
import { IconTrash, IconPlus } from '@tabler/icons-react';
import type { CustomField } from '../types/todo.types';

interface CustomFieldsSectionProps {
  customFields: CustomField[];
  isOwner: boolean;
  newFieldName: string;
  newFieldValue: string;
  onFieldNameChange: (v: string) => void;
  onFieldValueChange: (v: string) => void;
  onAdd: () => void;
  onDelete: (id: number) => void;
}

export const CustomFieldsSection = ({
  customFields, isOwner,
  newFieldName, newFieldValue,
  onFieldNameChange, onFieldValueChange,
  onAdd, onDelete,
}: CustomFieldsSectionProps) => (
  <>
    <Stack gap="xs" mb="sm">
      {customFields.map(cf => (
        <Group key={cf.id ?? cf.name} justify="space-between" bg="var(--mantine-color-gray-0)" p="xs">
          <Text size="sm"><b>{cf.name}:</b> {cf.value}</Text>
          {isOwner && (
            <ActionIcon color="red" variant="subtle" onClick={() => cf.id != null && onDelete(cf.id)}>
              <IconTrash size={14} />
            </ActionIcon>
          )}
        </Group>
      ))}
      {customFields.length === 0 && (
        <Text c="dimmed" size="sm" ta="center">No custom fields</Text>
      )}
    </Stack>

    {isOwner && (
      <Group align="flex-end">
        <TextInput
          style={{ flex: 1 }} label="Field Name" placeholder="e.g. Due Date"
          value={newFieldName} onChange={e => onFieldNameChange(e.target.value)}
        />
        <TextInput
          style={{ flex: 1 }} label="Value" placeholder="e.g. 2024-01-01"
          value={newFieldValue} onChange={e => onFieldValueChange(e.target.value)}
        />
        <Button leftSection={<IconPlus size={14} />} onClick={onAdd} variant="light">Add Option</Button>
      </Group>
    )}
  </>
);
