import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

const tagSchema = z.object({ name: z.string().min(1).max(50) });

router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const tags = await prisma.tag.findMany({ where: { userId: req.userId! }, orderBy: { name: 'asc' } });
  res.json(tags);
});

router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const result = tagSchema.safeParse(req.body);
  if (!result.success) { res.status(400).json({ error: result.error.flatten() }); return; }
  const existing = await prisma.tag.findFirst({ where: { name: result.data.name, userId: req.userId! } });
  if (existing) { res.json(existing); return; }
  const tag = await prisma.tag.create({ data: { name: result.data.name, userId: req.userId! } });
  res.status(201).json(tag);
});

router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const tag = await prisma.tag.findFirst({ where: { id: req.params.id, userId: req.userId! } });
  if (!tag) { res.status(404).json({ error: 'Not found' }); return; }
  await prisma.tag.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

export default router;
