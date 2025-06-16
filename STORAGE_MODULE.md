# Módulo de Storage

Este módulo se encarga de la gestión de archivos dentro de la aplicación. Proporciona un conjunto de servicios y controladores para subir, actualizar y eliminar archivos. A continuación se detallan los campos principales de la entidad que representa a los archivos y de los DTOs utilizados para su manipulación.

## Entidad `File`
La entidad `File` se encuentra en `src/modules/storage/domain/entities/file.entity.ts` y contiene la siguiente información:

- `_id` – Identificador único del archivo.
- `bucket` – Carpeta o contenedor donde se almacenará el archivo.
- `key` – Nombre o clave del archivo dentro del bucket.
- `originalName` – Nombre original con el que se subió el archivo.
- `extension` – Extensión del archivo.
- `size` – Tamaño en bytes.
- `url` – URL pública o interna para acceder al archivo.
- `history` – Arreglo con el historial de acciones realizadas sobre el archivo.

```ts
export class File {
    constructor(
        public readonly _id: unknown,
        public bucket: string,
        public key: string,
        public originalName: string,
        public extension: string,
        public size: number,
        public url: string,
        public history: { action: string; timestamp: Date }[] = [],
    ) {}
}
```

## DTOs de almacenamiento

### `CreateFileDto`
Ubicado en `src/shared/application/dtos/create-file.dto.ts`. Se utiliza para crear un nuevo archivo. Sus campos son:

- `file` – Archivo recibido por Multer.
- `bucket` – Bucket o carpeta donde se guardará.
- `path` – Ruta donde se ubicará dentro del bucket.

### `UpdateFileDto`
Ubicado en `src/shared/application/dtos/update-file.dto.ts`. Permite sustituir el archivo existente por uno nuevo.

- `file` – Archivo actualizado.
- `id` – Identificador del archivo a modificar.
- `bucket` – Bucket en el que se almacenará el nuevo archivo.

### `FileMetaDto`
Se encuentra en `src/shared/application/dtos/file-meta.dto.ts`. Resume la información retornada luego de una operación de almacenamiento.

- `id` – Identificador del archivo (opcional).
- `bucket` – Bucket donde está ubicado.
- `key` – Clave interna del archivo.
- `originalName` – Nombre original con el que se subió.
- `extension` – Extensión o tipo de archivo.
- `size` – Tamaño en bytes.
- `url` – URL de acceso al archivo.

## Constantes de ubicaciones

El archivo `src/modules/storage/storage-locations.ts` define rutas comunes dentro del bucket para organizar los archivos. Ejemplo:

```ts
export const StorageLocations = {
    User: {
        Avatar: 'users/avatar',
        IDDocumentation: 'users/id-documentation',
    },
} as const;
```

Estas rutas pueden utilizarse al momento de subir archivos para mantener un orden consistente.
