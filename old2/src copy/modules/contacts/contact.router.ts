import { Router } from 'express';
// import { createContact } from './contact.controller';
import { validate } from '../../core/middlewares/validateMiddleware';
import { ContactSchema } from './contact.schema';

const router = Router();

// router.post('/contact', validate(ContactSchema), createContact);

// router.get('/', getContacts);
// router.get('/:id', getContact);
// router.post('/', createContact);
// router.put('/:id', updateContact);

// export default router;

export default router;
