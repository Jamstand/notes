import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

const noteSchema = z.object({
  title: z.string().max(500).optional(),
  content: z.any().optional(),
  notebookId: z.string().nullable().optional(),
  isPinned: z.boolean().optional(),
});

const noteInclude = {
  tags: { include: { tag: true } },
  notebook: true,
};

function formatNote(note: any) {
  return {
    ...note,
    tags: note.tags.map((nt: any) => nt.tag),
  };
}

router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const { notebookId, tagId, search, trashed, pinned } = req.query;
  const where: any = { userId: req.userId!, isTrashed: trashed === 'true' };
  if (notebookId) where.notebookId = notebookId;
  if (pinned === 'true') where.isPinned = true;
  if (tagId) where.tags = { some: { tagId: tagId as string } };
  if (search) {
    where.OR = [
      { title: { contains: search as string, mode: 'insensitive' } },
    ];
  }
  const notes = await prisma.note.findMany({
    where,
    include: noteInclude,
    orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }],
  });
  res.json(notes.map(formatNote));
});

router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const result = noteSchema.safeParse(req.body);
  if (!result.success) { res.status(400).json({ error: result.error.flatten() }); return; }
  const note = await prisma.note.create({
    data: { ...result.data, userId: req.userId!, title: result.data.title || 'Untitled' },
    include: noteInclude,
  });
  res.status(201).json(formatNote(note));
});

router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const note = await prisma.note.findFirst({ where: { id: req.params.id, userId: req.userId! }, include: noteInclude });
  if (!note) { res.status(404).json({ error: 'Not found' }); return; }
  res.json(formatNote(note));
});

router.put('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const result = noteSchema.safeParse(req.body);
  if (!result.success) { res.status(400).json({ error: result.error.flatten() }); return; }
  const note = await prisma.note.findFirst({ where: { id: req.params.id, userId: req.userId! } });
  if (!note) { res.status(404).json({ error: 'Not found' }); return; }
  const updated = await prisma.note.update({ where: { id: req.params.id }, data: result.data, include: noteInclude });
  res.json(formatNote(updated));
});

router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  const note = await prisma.note.findFirst({ where: { id: req.params.id, userId: req.userId! } });
  if (!note) { res.status(404).json({ error: 'Not found' }); return; }
  const updated = await prisma.note.update({ where: { id: req.params.id }, data: { isTrashed: true }, include: noteInclude });
  res.json(formatNote(updated));
});

router.put('/:id/restore', async (req: AuthRequest, res: Response): Promise<void> => {
  const note = await prisma.note.findFirst({ where: { id: req.params.id, userId: req.userId! } });
  if (!note) { res.status(404).json({ error: 'Not found' }); return; }
  const updated = await prisma.note.update({ where: { id: req.params.id }, data: { isTrashed: false }, include: noteInclude });
  res.json(formatNote(updated));
});

router.delete('/:id/permanent', async (req: AuthRequest, res: Response): Promise<void> => {
  const note = await prisma.note.findFirst({ where: { id: req.params.id, userId: req.userId! } });
  if (!note) { res.status(404).json({ error: 'Not found' }); return; }
  await prisma.note.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
});

router.put('/:id/tags', async (req: AuthRequest, res: Response): Promise<void> => {
  const { tagIds } = req.body as { tagIds: string[] };
  if (!Array.isArray(tagIds)) { res.status(400).json({ error: 'tagIds must be an array' }); return; }
  const note = await prisma.note.findFirst({ where: { id: req.params.id, userId: req.userId! } });
  if (!note) { res.status(404).json({ error: 'Not found' }); return; }
  await prisma.noteTag.deleteMany({ where: { noteId: req.params.id } });
  if (tagIds.length > 0) {
    await prisma.noteTag.createMany({ data: tagIds.map((tagId) => ({ noteId: req.params.id, tagId })) });
  }
  const updated = await prisma.note.findFirst({ where: { id: req.params.id }, include: noteInclude });
  res.json(formatNote(updated!));
});

export default router;
