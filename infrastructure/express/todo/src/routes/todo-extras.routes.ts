import { Router } from 'express';
import { shareTodo, unshareTodo } from '@todo/todo-server';
import { addCustomField, deleteCustomField } from '@todo/todo-server';

const router = Router();

router.post('/todo/:todoId/share', async (req, res) => {
  try {
    await shareTodo(req.params.todoId, req.body.userId);
    res.json({ message: 'Shared successfully' });
  } catch (err: any) {
    if (err.message === 'User not found') return res.status(404).json({ error: err.message });
    if (err.message === 'Cannot share with yourself') return res.status(400).json({ error: err.message });
    res.status(500).json({ error: 'Failed to share' });
  }
});

router.delete('/todo/:todoId/share/:userId', async (req, res) => {
  try {
    await unshareTodo(req.params.todoId, req.params.userId);
    res.json({ message: 'Unshared successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to unshare' });
  }
});

router.post('/todo/:todoId/custom-fields', async (req, res) => {
  try {
    await addCustomField(req.params.todoId, req.body.name, req.body.value);
    res.json({ message: 'Field added' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add custom field' });
  }
});

router.delete('/todo/:todoId/custom-fields/:fieldId', async (req, res) => {
  try {
    await deleteCustomField(req.params.fieldId);
    res.json({ message: 'Deleted custom field' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete' });
  }
});

export default router;
