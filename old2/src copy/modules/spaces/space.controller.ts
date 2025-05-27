


import { Request, Response } from "express";
import Space from "./space.model";

import * as SpaceService from "./space.service";

export const createSpace = async (req: Request, res: Response): Promise<void> => {
    try {
        const space = await SpaceService.create(req.body);
        res.json(space);
    } catch (error: any) {
        res.status(400).json({ error: error.message || 'Error al crear espacio' });
    }
}


export const getSpaces = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await SpaceService.paginate(req.query);
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message || 'Error al obtener espacios' });
    }
};
    
 export const deleteSpace = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await SpaceService.deleteOne({ _id: req.params.id });
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message || 'Error al eliminar espacio' });
    }
};

export const updateSpace = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await SpaceService.update({ _id: req.params.id }, req.body);
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message || 'Error al actualizar espacio' });
    }
};


export const deleteOne = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await SpaceService.deleteOne({ _id: req.params.id });
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message || 'Error al eliminar espacio' });
    }
};