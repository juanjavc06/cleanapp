import { Request, Response } from 'express';
import * as SpaceService from './space.service';
import { isValidObjectId } from 'mongoose';

export const createSpace = async (req: Request, res: Response) => {
  try {
    const result = await SpaceService.create(req.body);
    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Error al crear espacio' });
  }
};

export const getSpaces = async (req: Request, res: Response) => {
  try {
    const result = await SpaceService.paginate(req.query);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error al obtener espacios' });
  }
};

export const getSpace = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const result = await SpaceService.findOne({ _id: id });
    if (!result) {
      return res.status(404).json({ error: 'Espacio no encontrado' });
    }

    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error al buscar espacio' });
  }
};

export const updateSpace = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const result = await SpaceService.update({ _id: id }, req.body);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Error al actualizar espacio' });
  }
};
