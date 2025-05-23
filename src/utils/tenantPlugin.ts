// mongooseTenantPlugin.ts
import { Schema } from "mongoose";

export function tenantPlugin(schema: Schema, options: { tenantIdKey: string } = { tenantIdKey: "tenantId" }) {
  const tenantKey = options.tenantIdKey;

  // Agrega tenantId al esquema si no existe
  if (!schema.path(tenantKey)) {
    schema.add({ [tenantKey]: { type: String, required: true, index: true } });
  }

  // Hook para setear tenantId en los nuevos documentos
  schema.pre("save", function (next) {
    if (!this[tenantKey] && this.$tenantId) {
      this[tenantKey] = this.$tenantId;
    }
    next();
  });

  // Hook para setear tenantId en insertMany
  schema.pre("insertMany", function (next, docs: any[]) {
    for (const doc of docs) {
      if (!doc[tenantKey] && doc.$tenantId) {
        doc[tenantKey] = doc.$tenantId;
      }
    }
    next();
  });

  // Hook para aplicar el filtro automáticamente
//   const methods = ["find", "findOne", "findOneAndUpdate", "count", "countDocuments", "updateMany", "updateOne"];

//   methods.forEach((method) => {
//     schema.pre(method, function () {
//       const tenantId = this.getOptions()?.tenantId;
//       if (tenantId) {
//         this.setQuery({ ...this.getQuery(), [tenantKey]: tenantId });
//       }
//     });
//   });
}
