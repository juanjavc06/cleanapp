import { Request, Response } from 'express';
import {
  createRole,
  deleteRole,
  updateRole,
  paginateRoles,
  getRole
} from '../services/role.service';
import { handleError } from '../../../shared/appError';

export const create = async (req: Request, res: Response) => {
  try {
    const role = await createRole(req.body);
    console.log('role', role);
    res.status(201).json(role);
  } catch (error: unknown) {
    handleError(error, res);
  }
};

export const remove = async (req: Request, res: Response) => {
  try {

    const role = await deleteRole(req.params.id);
    res.status(200).json(role);
  } catch (error: unknown) {
    handleError(error, res);
  }
};

export const update = async (req: Request, res: Response) => {
  try {
    
    const role = await updateRole(req.params.id, req.body);
    res.status(200).json(role);
  } catch (error: unknown) {
    handleError(error, res);
  }
};

export const findOne = async (req: Request, res: Response) => {
  try {
    const role = await getRole(req.params.id);
    res.status(200).json(role);
  } catch (error: unknown) {
    handleError(error, res);
  }
};

export const paginate = async (req: Request, res: Response) => {
  try {
    const { page, limit, sort, ...filters } = req.query;

    const query = {
      page: parseInt(page as string) || 1,
      limit: parseInt(limit as string) || 10,
      sort: sort ? JSON.parse(sort as string) : { createdAt: -1 }
    };

    const result = await paginateRoles(query, filters);
    res.status(200).json(result);
  } catch (error: unknown) {
    handleError(error, res);
  }
};

