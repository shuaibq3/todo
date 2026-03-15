import { Stack, Group, Text, ActionIcon, TextInput, Button, Alert } from '@mantine/core';
import { IconTrash, IconShare, IconAlertCircle } from '@tabler/icons-react';
import type { SharedUser } from '../types/todo.types';

interface SharingSectionProps {
  sharedWith: SharedUser[];
  shareUsername: string;
  isSharing: boolean;
  shareError: string;
  shareSuccess: boolean;
  onShareUsernameChange: (value: string) => void;
  onShare: () => void;
  onUnshare: (userId: string) => void;
}

export const SharingSection = ({
  sharedWith, shareUsername, isSharing, shareError, shareSuccess,
  onShareUsernameChange, onShare, onUnshare,
}: SharingSectionProps) => (
  <>
    <Stack gap="xs" mb="md">
      {sharedWith.map(sw => (
        <Group key={sw.username} justify="space-between" bg="var(--mantine-color-gray-0)" p="xs">
          <Text size="sm">Shared with <b>{sw.name}</b> (@{sw.username})</Text>
          <ActionIcon color="red" variant="subtle" size="sm" onClick={() => onUnshare(sw.username)}>
            <IconTrash size={14} />
          </ActionIcon>
        </Group>
      ))}
      {sharedWith.length === 0 && (
        <Text c="dimmed" size="sm" ta="center">Not shared with anyone</Text>
      )}
    </Stack>

    <Stack gap="xs">
      <Group align="flex-end">
        <TextInput
          style={{ flex: 1 }}
          label="Share with (Username)"
          placeholder="Enter username"
          value={shareUsername}
          onChange={e => onShareUsernameChange(e.target.value)}
          error={shareError}
        />
        <Button
          leftSection={<IconShare size={14} />}
          onClick={onShare}
          loading={isSharing}
          disabled={!shareUsername}
        >
          Share
        </Button>
      </Group>

      {shareError && (
        <Alert icon={<IconAlertCircle size={16} />} title="Error" color="red" variant="light">
          {shareError}
        </Alert>
      )}
      {shareSuccess && (
        <Alert title="Success" color="green" variant="light">
          Task shared successfully!
        </Alert>
      )}
    </Stack>
  </>
);
