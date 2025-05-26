import { Schema, model, AggregatePaginateModel } from "mongoose";
// import { getSchemaTreePermission } from "..";

import { PermissionSchema, PermissionType } from "./permission.model";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";


export interface RoleAttrs {
  name?: string | null;
  description?: string | null;
  editable?: boolean;
  permissions?: PermissionType[];
}

export interface RoleDoc extends Document, RoleAttrs {
    toObject(): RoleAttrs; 
}


export const RolesSchema = new Schema({

    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },

    editable: {
        type: Boolean,  
        default: true
    },

    permissions: [PermissionSchema],

}, { timestamps: true, })


RolesSchema.plugin(mongooseAggregatePaginate)

const RoleModel = model<RoleDoc, AggregatePaginateModel<RoleDoc>>('roles', RolesSchema);

export default RoleModel
