import { Router, Response } from 'express';
import prisma from '../lib/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  const q = (req.query.q as string) || '';
  if (!q.trim()) { res.json([]); return; }
  const notes = await prisma.note.findMany({
    where: {
      userId: req.userId!,
      isTrashed: false,
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
      ],
    },
    include: { tags: { include: { tag: true } }, notebook: true },
    orderBy: { updatedAt: 'desc' },
    take: 50,
  });
  res.json(notes.map((n) => ({ ...n, tags: n.tags.map((nt) => nt.tag) })));
});

export default router;
