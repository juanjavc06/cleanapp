# Ordenamiento de Roles

Este documento describe el formato recomendado para enviar los criterios de ordenamiento y cómo se procesan en el servidor.

## Envío desde el cliente

La petición **POST** `/roles` acepta en el cuerpo un campo `sorts`. Puede enviarse de dos formas:

```json
{ "sorts": [ { "name": 1 }, { "createdAt": -1 } ] }
```

o bien

```json
{ "sorts": [["name", 1], ["createdAt", -1]] }
```

El valor `1` indica orden ascendente y `-1` descendente.

## Procesamiento en el servidor

En `MongoRoleRepository` se usa la función `prepareSortArgument` (ubicada en `src/shared/utils/convert-sort-array.ts`) para convertir el arreglo recibido a un formato compatible con `Model.sort()` de Mongoose:

```ts
const sortArg = prepareSortArgument(sorts);
this.roleModel.find(mongoFilters).sort(sortArg);
```

De esta forma se garantiza que el ordenamiento funcione correctamente sin importar el formato utilizado por el cliente.
