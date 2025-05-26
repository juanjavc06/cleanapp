import { FilterQuery, PipelineStage } from "mongoose";
import RoleModel, { RoleAttrs, RoleDoc } from "../models/role.model";
import { Paginate } from "../../../shared/paginate.type";
import { RoleNotFoundError } from "../errors/role.errors";

export const createRole = async (data: RoleAttrs) => {
  try {
    const role = new RoleModel(data);
    return await role.save();
  } catch (err: any) {
    //   if (err.code === 11000 && err.keyPattern?.email) {
    //     throw new EmailDuplicadoError(); // error ya entendible
    //   }
    throw err; // otros errores sí se pueden propagar
  }
};


export const deleteRole = async (id: string) => {
  try {
    if (await RoleModel.findById(id) === null)  throw new RoleNotFoundError();
    const role = await RoleModel.findByIdAndDelete(id);
    return role;
  } catch (err: any) {
    throw err;
  }
}

export const updateRole = async (id: string, data: RoleAttrs): Promise<RoleDoc | null> => {
  try {

    if (await RoleModel.findById(id) === null)  throw new RoleNotFoundError();
    const role = await RoleModel.findByIdAndUpdate(id, data, { new: true });
    return role;
  } catch (err: any) {
    throw err;
  }
}


export const paginateRoles = async (query: Paginate<RoleDoc>, filter: FilterQuery<RoleDoc>) => {
  const {
    page = 1,
    limit = 10,
    sort = { createdAt: -1 },
  } = query;


  let pipeline: PipelineStage[] = [
    {
      $match: filter
    },
  ];

  if (sort) pipeline.push({ $sort: sort });

  return RoleModel.aggregatePaginate(
    pipeline,
    {
      page: Number(page),
      limit: Number(limit),
      customLabels: {
        docs: 'data',
        totalDocs: 'total',
        limit: 'limit',
        page: 'page',
        nextPage: 'next',
        prevPage: 'prev',
        totalPages: 'pages',
      },
    }
  );
};


export const getRole = async (id: string) => {
  try {

    const role = await RoleModel.findById(id);
    if (role === null)  throw new RoleNotFoundError();

    return role;
  } catch (err: any) {
    throw err;
  }
}