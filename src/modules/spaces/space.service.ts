


import { FilterQuery, UpdateQuery } from 'mongoose'
import Space, {SpaceAttrs, SpaceDoc, SpaceSchema} from './space.model'


export const create = (data: SpaceAttrs) => {
    const space = new Space(data)
    return space.save()
}


export const paginate = (query: any) => {
    const { limit = 10, page = 1 } = query
    return Space.find().limit(limit).skip((page - 1) * limit)
}

export const find = (query: FilterQuery<SpaceDoc>) => {
    return Space.findOne(query)
}

export const update = async (
    query: FilterQuery<SpaceDoc>,
    update: UpdateQuery<SpaceDoc>
) => {
    const updated = await Space.findOneAndUpdate(query, update, {
      new: true,
      runValidators: true
    });
  
    if (!updated) {
      throw new Error('Espacio no encontrado para actualizar.');
    }
  
    return updated;
};


export const deleteOne = (query: FilterQuery<SpaceDoc>) => {
    return Space.findOneAndDelete(query)
}
        