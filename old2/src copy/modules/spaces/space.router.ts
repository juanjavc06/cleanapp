import { Router } from 'express';
import { createSpace } from './space.controller';
import { validate } from '../../core/middlewares/validateMiddleware';
import { SpaceSchema } from './space.schema';

const router = Router();

router.post('/space', validate(SpaceSchema), createSpace);

export default router;
