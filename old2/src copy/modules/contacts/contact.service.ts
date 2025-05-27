

import { FilterQuery, UpdateQuery } from 'mongoose'
import Contact, {ContactAttrs, ContactDoc, ContactSchema} from './models/contact.model'


export const create = (data: ContactAttrs) => {
    const contact = new Contact(data)
    return contact.save()
}


export const paginate = (query: any) => {
    const { limit = 10, page = 1 } = query
    return Contact.find().limit(limit).skip((page - 1) * limit)
}

export const findOne = (query: FilterQuery<ContactDoc>) => {
    return Contact.findOne(query)
}

export const update = async (
    query: FilterQuery<ContactDoc>,
    update: UpdateQuery<ContactDoc>
) => {
    const updated = await Contact.findOneAndUpdate(query, update, {
      new: true,
      runValidators: true
    });
  
    if (!updated) {
      throw new Error('Espacio no encontrado para actualizar.');
    }
  
    return updated;
};
