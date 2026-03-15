import { useState } from 'react';
import { Modal, TextInput, Textarea, Button } from '@mantine/core';

interface CreateTodoModalProps {
  opened: boolean;
  onClose: () => void;
  onCreate: (title: string, description: string) => Promise<void>;
}

export const CreateTodoModal = ({ opened, onClose, onCreate }: CreateTodoModalProps) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = async () => {
    if (!title) return;
    await onCreate(title, description);
    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Add New Task">
      <TextInput
        label="Title" required
        value={title} onChange={e => setTitle(e.target.value)}
      />
      <Textarea
        label="Description" mt="md"
        value={description} onChange={e => setDescription(e.target.value)}
      />
      <Button fullWidth mt="xl" onClick={handleCreate}>Create Task</Button>
    </Modal>
  );
};
