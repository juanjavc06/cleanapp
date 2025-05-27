

//     }
import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';



export const validate = (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction): void => {
  try {
    if (!req.body === null) {
      res.status(400).json({ error: 'No se proporcionaron datos' });
    }
    schema.parse(req.body);
    next();
  } catch (error: any) {
    res.status(400).json({ error: 'Los datos no son correctos', issues: error.errors });
  }
};