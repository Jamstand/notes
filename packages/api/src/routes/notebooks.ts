import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

const notebookSchema = z.object({ title: z.string().min(1).max(100) });

router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const notebooks = await prisma.notebook.findMany({
    where: { userId: req.userId! },
    orderBy: { createdAt: 'asc' },
  });
  res.json(notebooks);
});

router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const result = notebookSchema.safeParse(req.body);
  if (!result.success) { res.status(400).json({ error: result.error.flatten() }); return; }
  const notebook = await prisma.notebook.create({
    data: { title: result.data.title, userId: req.userId! },
  });
  res.status(201).json(notebook);
});

router.put('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const result = notebookSchema.safeParse(req.body);
  if (!result.success) { res.status(400).json({ error: result.error.flatten() }); return; }
  const notebook = await prisma.notebook.findFirst({ where: { id: req.params.id, userId: req.userId! } });
  if (!notebook) { res.status(404).json({ error: 'Not found' }); return; }
  const updated = await prisma.notebook.update({ where: { id: req.params.id }, data: { title: result.data.title } });
  res.json(updated);
});

router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const notebook = await prisma.notebook.findFirst({ where: { id: req.params.id, userId: req.userId! } });
  if (!notebook) { res.status(404).json({ error: 'Not found' }); return; }
  await prisma.notebook.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

export default router;
