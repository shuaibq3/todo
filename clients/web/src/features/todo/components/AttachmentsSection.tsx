import { Stack, Group, Text, ActionIcon, Anchor, Button, FileButton } from '@mantine/core';
import { IconTrash, IconPaperclip } from '@tabler/icons-react';
import type { Attachment } from '../types/todo.types';

interface AttachmentsSectionProps {
  attachments: Attachment[];
  isOwner: boolean;
  isUploading: boolean;
  onDownload: (attachmentId: string) => void;
  onRemove: (attachmentId: string) => void;
  onUpload: (file: File | null) => void;
}

const parseAttachmentName = (attachment: Attachment): string => {
  try {
    const parsed = JSON.parse(attachment.metadata);
    return parsed.originalname ?? attachment.path;
  } catch {
    return attachment.path;
  }
};

export const AttachmentsSection = ({
  attachments, isOwner, isUploading,
  onDownload, onRemove, onUpload,
}: AttachmentsSectionProps) => (
  <>
    <Stack gap="xs" mb="sm">
      {attachments.map(att => (
        <Group key={att.path} justify="space-between" bg="var(--mantine-color-gray-0)" p="xs">
          <Anchor
            size="sm"
            onClick={() => onDownload(att.path)}
            style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
          >
            <IconPaperclip size={14} /> {parseAttachmentName(att)}
          </Anchor>
          {isOwner && (
            <ActionIcon color="red" variant="subtle" size="sm" onClick={() => onRemove(att.path)}>
              <IconTrash size={14} />
            </ActionIcon>
          )}
        </Group>
      ))}
      {attachments.length === 0 && (
        <Text c="dimmed" size="sm" ta="center">No attachments</Text>
      )}
    </Stack>

    {isOwner && (
      <Group>
        <FileButton onChange={onUpload} accept="*/*">
          {props => (
            <Button {...props} variant="outline" leftSection={<IconPaperclip size={14} />} loading={isUploading}>
              Upload File
            </Button>
          )}
        </FileButton>
      </Group>
    )}
  </>
);
