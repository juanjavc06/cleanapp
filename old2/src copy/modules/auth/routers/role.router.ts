import { Router } from 'express';
import * as RoleController from '../controllers/role.controller';
import { validateZodSchema } from '../../../core/middlewares/validation.middleware';
import { RoleSchema } from '../schemas/role.schema';

const router = Router();

// Obtener lista paginada de roles
router.get('/roles', RoleController.paginate);

// Obtener un rol por ID
router.get('/role/:id', RoleController.findOne);

// Crear un rol
router.post('/role', [validateZodSchema(RoleSchema)], RoleController.create);

// Actualizar un rol por ID
router.put('/role/:id', [validateZodSchema(RoleSchema)], RoleController.update);

// Eliminar un rol por ID
router.delete('/role/:id', RoleController.remove);

export default router;
