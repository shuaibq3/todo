import { useEffect, useState } from 'react';
import { 
  getTodos, 
  createTodo, 
  updateTodoStatus, 
  deleteTodo, 
  getTodoDetails, 
  updateTodo, 
  addCustomField, 
  removeCustomField,
  shareTodo,
  unshareTodo,
  uploadAttachment,
  removeAttachment,
  getAttachmentUrl
} from './api';
import type { Todo, CustomField, Attachment } from './api';
import { Title, Container, Grid, Paper, Text, Button, ActionIcon, Stack, Modal, TextInput, Textarea, Group, FileButton, Divider, Anchor, Badge, Alert } from '@mantine/core';
import { IconTrash, IconPlus, IconLogout, IconPaperclip, IconShare, IconAlertCircle } from '@tabler/icons-react';
import { useAuth } from '../../context/AuthContext';

const STATUSES = ['todo', 'doing', 'done', 'cancelled'];

export default function KanbanBoard() {
  const [todos, setTodos] = useState<Todo[]>([]);
  // Create Modal
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  
  // Edit/View Modal
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  
  // New Custom Field State
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Sharing State
  const [shareUsername, setShareUsername] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState('');
  const [shareSuccess, setShareSuccess] = useState(false);
  const [sharedWith, setSharedWith] = useState<{ username: string; name: string }[]>([]);

  const { logout, username } = useAuth();

  const loadTodos = async () => {
    try {
      const data = await getTodos();
      setTodos(data);
    } catch(err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadTodos();
  }, []);

  // --- Drag and Drop ---
  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('todoId', id);
  };

  const handleDrop = async (e: React.DragEvent, status: string) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('todoId');
    if (id) {
      setTodos(prev => prev.map(t => t.id === id ? { ...t, status } : t));
      await updateTodoStatus(id, status);
      loadTodos();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // --- Core Todo Actions ---
  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteTodo(id);
    loadTodos();
  };

  const handleCreate = async () => {
    if(!newTitle) return;
    await createTodo({ title: newTitle, description: newDescription, status: 'todo' });
    setNewTitle('');
    setNewDescription('');
    setCreateOpen(false);
    loadTodos();
  };

  // --- Edit Todo Actions ---
  const handleOpenEdit = async (todo: Todo) => {
    try {
      const details = await getTodoDetails(todo.id);
      setEditingTodo(details);
      setEditTitle(details.title);
      setEditDescription(details.description);
      setCustomFields(details.customFields || []);
      setAttachments(details.attachments || []);
      setSharedWith(details.sharedWith || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveEdit = async () => {
    if(!editingTodo) return;
    await updateTodo(editingTodo.id, { title: editTitle, description: editDescription });
    setEditingTodo(null);
    loadTodos();
  };

  // --- Custom Fields Actions ---
  const handleAddCustomField = async () => {
    if(!editingTodo || !newFieldName || !newFieldValue) return;
    await addCustomField(editingTodo.id, newFieldName, newFieldValue);
    setNewFieldName('');
    setNewFieldValue('');
    // Reload details
    handleOpenEdit(editingTodo);
  };

  const handleDeleteCustomField = async (fieldId: number) => {
    if(!editingTodo) return;
    await removeCustomField(editingTodo.id, fieldId);
    handleOpenEdit(editingTodo);
  };

  // --- Attachment Actions ---
  const handleUploadFile = async (file: File | null) => {
    if(!editingTodo || !file) return;
    setIsUploading(true);
    try {
      await uploadAttachment(editingTodo.id, file);
      handleOpenEdit(editingTodo);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const downloadAttachment = async (attachmentId: string) => {
    try {
      const url = await getAttachmentUrl(attachmentId);
      // Create a temporary link and trigger download
      const link = document.createElement('a');
      link.href = url;
      // Extract original filename if possible from the URL or state, 
      // but let the server headers (Content-Disposition) handle it primarily
      link.setAttribute('download', ''); 
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Failed to resolve signed url', err);
    }
  };

  const handleRemoveAttachment = async (attachmentId: string) => {
    if (!editingTodo) return;
    try {
      await removeAttachment(editingTodo.id, attachmentId);
      handleOpenEdit(editingTodo);
    } catch (err) {
      console.error('Failed to remove attachment', err);
    }
  };

  const handleShare = async () => {
    if (!editingTodo || !shareUsername) return;
    if (shareUsername === username) {
      setShareError('You cannot share a task with yourself');
      return;
    }
    setIsSharing(true);
    setShareError('');
    setShareSuccess(false);
    try {
      await shareTodo(editingTodo.id, shareUsername);
      setShareSuccess(true);
      setShareUsername('');
      // Refresh current todo details to show the new shared user immediately
      handleOpenEdit(editingTodo);
    } catch (err: any) {
      if (err.response?.status === 404) {
        setShareError('User not found');
      } else if (err.response?.status === 400) {
        setShareError(err.response.data.error);
      } else {
        setShareError('Failed to share todo');
      }
    } finally {
      setIsSharing(false);
    }
  };

  const handleUnshare = async (shareUserId: string) => {
    if (!editingTodo) return;
    try {
      await unshareTodo(editingTodo.id, shareUserId);
      handleOpenEdit(editingTodo);
    } catch (err) {
      console.error('Failed to unshare', err);
    }
  };

  return (
    <Container size="xl" mt="md">
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
         <Title order={2}>Kanban Board</Title>
         <div>
           <Button leftSection={<IconPlus size={16} />} onClick={() => setCreateOpen(true)} mr="md">Add Todo</Button>
           <Button variant="light" color="red" leftSection={<IconLogout size={16} />} onClick={logout}>Logout</Button>
         </div>
      </div>

      <Grid>
        {STATUSES.map(status => (
          <Grid.Col span={2.4} key={status}>
            <Paper 
              shadow="sm" 
              p="md" 
              withBorder 
              style={{ minHeight: '600px', backgroundColor: 'var(--mantine-color-gray-0)' }}
              onDrop={(e) => handleDrop(e, status)}
              onDragOver={handleDragOver}
            >
              <Title order={4} tt="uppercase" mb="md" c="dimmed">
                {status} ({todos.filter(t => t.status === status && t.ownerId === username).length})
              </Title>
              <Stack gap="sm">
                {todos.filter(t => t.status === status && t.ownerId === username).map(t => (
                  <Paper 
                    key={t.id} 
                    shadow="sm" 
                    p="sm" 
                    withBorder 
                    draggable
                    onDragStart={(e) => handleDragStart(e, t.id)}
                    style={{ cursor: 'grab' }}
                    onClick={() => handleOpenEdit(t)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <Text fw={500}>{t.title}</Text>
                        <Text size="xs" c="dimmed" lineClamp={2}>{t.description}</Text>
                      </div>
                      <ActionIcon color="red" variant="subtle" onClick={(e) => handleDelete(e, t.id)} style={{ zIndex: 10 }}>
                        <IconTrash size={16} />
                      </ActionIcon>
                    </div>
                  </Paper>
                ))}
              </Stack>
            </Paper>
          </Grid.Col>
        ))}
        {/* Shared With Me Column */}
        <Grid.Col span={2.4}>
          <Paper 
            shadow="sm" 
            p="md" 
            withBorder 
            style={{ minHeight: '600px', backgroundColor: 'var(--mantine-color-blue-0)' }}
          >
            <Title order={4} tt="uppercase" mb="md" c="blue">
              Shared With Me ({todos.filter(t => t.ownerId !== username).length})
            </Title>
            <Stack gap="sm">
              {todos.filter(t => t.ownerId !== username).map(t => (
                <Paper 
                  key={t.id} 
                  shadow="sm" 
                  p="sm" 
                  withBorder 
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleOpenEdit(t)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <Group justify="space-between" mb={4}>
                        <Text fw={500}>{t.title}</Text>
                        <Badge size="xs" variant="light">{t.status}</Badge>
                      </Group>
                      <Text size="xs" c="dimmed" lineClamp={2}>{t.description}</Text>
                      <Text size="xs" mt="xs" c="blue" fw={500}>Owner: {t.ownerName}</Text>
                    </div>
                  </div>
                </Paper>
              ))}
            </Stack>
          </Paper>
        </Grid.Col>
      </Grid>

      {/* CREATE MODAL */}
      <Modal opened={isCreateOpen} onClose={() => setCreateOpen(false)} title="Add New Task">
        <TextInput label="Title" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
        <Textarea label="Description" mt="md" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} />
        <Button fullWidth mt="xl" onClick={handleCreate}>Create Task</Button>
      </Modal>

      {/* EDIT MODAL */}
      <Modal opened={!!editingTodo} onClose={() => setEditingTodo(null)} title="Edit Task Detail" size="lg">
        {editingTodo && (
          <>
            <TextInput label="Title" value={editTitle} onChange={e => setEditTitle(e.target.value)} readOnly={editingTodo.ownerId !== username} />
            <Textarea label="Description" mt="sm" minRows={3} value={editDescription} onChange={e => setEditDescription(e.target.value)} readOnly={editingTodo.ownerId !== username} />
            
            <Divider my="lg" label="Custom Fields" labelPosition="center" />
            <Stack gap="xs" mb="sm">
              {customFields.map(cf => (
                 <Group key={cf.id} justify="space-between" bg="var(--mantine-color-gray-0)" p="xs">
                   <Text size="sm"><b>{cf.name}:</b> {cf.value}</Text>
                   {editingTodo.ownerId === username && (
                     <ActionIcon color="red" variant="subtle" onClick={() => handleDeleteCustomField(cf.id)}>
                       <IconTrash size={14} />
                     </ActionIcon>
                   )}
                 </Group>
              ))}
              {customFields.length === 0 && <Text c="dimmed" size="sm" ta="center">No custom fields</Text>}
            </Stack>

            {editingTodo.ownerId === username && (
              <Group align="flex-end">
                <TextInput style={{flex: 1}} label="Field Name" placeholder="e.g. Due Date" value={newFieldName} onChange={e => setNewFieldName(e.target.value)} />
                <TextInput style={{flex: 1}} label="Value" placeholder="e.g. 2024-01-01" value={newFieldValue} onChange={e => setNewFieldValue(e.target.value)} />
                <Button leftSection={<IconPlus size={14} />} onClick={handleAddCustomField} variant="light">Add Option</Button>
              </Group>
            )}

            <Divider my="lg" label="Attachments" labelPosition="center" />
            <Stack gap="xs" mb="sm">
              {attachments.map(att => {
                let parsed = { originalname: att.path };
                try { parsed = JSON.parse(att.metadata); } catch(e){ console.error(e); }
                return (
                 <Group key={att.path} justify="space-between" bg="var(--mantine-color-gray-0)" p="xs">
                   <Anchor size="sm" onClick={() => downloadAttachment(att.path)} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                     <IconPaperclip size={14} /> {parsed.originalname}
                   </Anchor>
                   {editingTodo.ownerId === username && (
                     <ActionIcon color="red" variant="subtle" size="sm" onClick={() => handleRemoveAttachment(att.path)}>
                       <IconTrash size={14} />
                     </ActionIcon>
                   )}
                 </Group>
              )})}
              {attachments.length === 0 && <Text c="dimmed" size="sm" ta="center">No attachments</Text>}
            </Stack>
            
            {editingTodo.ownerId === username && (
              <Group>
                 <FileButton onChange={handleUploadFile} accept="*/*">
                  {(props) => <Button {...props} variant="outline" leftSection={<IconPaperclip size={14} />} loading={isUploading}>Upload File</Button>}
                </FileButton>
              </Group>
            )}

            {editingTodo.ownerId === username && (
              <>
                <Divider my="lg" label="Share Task" labelPosition="center" />
                <Stack gap="xs" mb="md">
                  {sharedWith.map(sw => (
                    <Group key={sw.username} justify="space-between" bg="var(--mantine-color-gray-0)" p="xs">
                      <Text size="sm">Shared with <b>{sw.name}</b> (@{sw.username})</Text>
                      <ActionIcon color="red" variant="subtle" size="sm" onClick={() => handleUnshare(sw.username)}>
                        <IconTrash size={14} />
                      </ActionIcon>
                    </Group>
                  ))}
                  {sharedWith.length === 0 && <Text c="dimmed" size="sm" ta="center">Not shared with anyone</Text>}
                </Stack>

                <Stack gap="xs">
                  <Group align="flex-end">
                    <TextInput 
                      style={{flex: 1}} 
                      label="Share with (Username)" 
                      placeholder="Enter username" 
                      value={shareUsername} 
                      onChange={e => {
                        setShareUsername(e.target.value);
                        setShareError('');
                        setShareSuccess(false);
                      }} 
                      error={shareError}
                    />
                    <Button 
                      leftSection={<IconShare size={14} />} 
                      onClick={handleShare} 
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
            )}

            <Divider my="lg" />
            <Group justify="flex-end">
              <Button variant="default" onClick={() => setEditingTodo(null)}>
                {editingTodo.ownerId === username ? 'Cancel' : 'Close'}
              </Button>
              {editingTodo.ownerId === username && (
                <Button onClick={handleSaveEdit}>Save Changes</Button>
              )}
            </Group>
          </>
        )}
      </Modal>

    </Container>
  );
}
