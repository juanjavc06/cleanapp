# Módulo de Storage

Este módulo se encarga de la gestión de archivos dentro de la aplicación. Proporciona un conjunto de servicios y controladores para subir, actualizar y eliminar archivos. A continuación se detallan los campos principales de la entidad que representa a los archivos y de los DTOs utilizados para su manipulación.

## Estructura general

```
src/modules/storage
├── application
│   ├── interfaces
│   │   └── file-storage.interface.ts
│   └── services
│       ├── file.service.ts
│       └── tests/
├── domain
│   ├── entities
│   │   └── file.entity.ts
│   └── interfaces
│       ├── file-props.interface.ts
│       └── file-repository.interface.ts
├── infrastructure
│   ├── database
│   │   ├── repositories
│   │   │   ├── file.repository.ts
│   │   │   └── tests/
│   │   └── schemas
│   │       └── file.schema.ts
│   └── storage
│       ├── in-memory-storage.adapter.ts
│       ├── minio-storage.adapter.ts
│       ├── s3aws.storage.ts
│       └── tests/
├── presentation
│   └── controllers
│       └── file.controller.ts
├── storage-locations.ts
└── storage.module.ts
```

## Archivos principales
- **storage.module.ts**: registra servicios y controladores del módulo.
- **storage-locations.ts**: define carpetas comunes para organizar archivos.
- **application/interfaces/file-storage.interface.ts**: contrato de los adaptadores de almacenamiento.
- **application/services/file.service.ts**: lógica para subir, reemplazar y eliminar archivos.
- **domain/entities/file.entity.ts**: modelo de archivo con su historial.
- **domain/interfaces/file-repository.interface.ts**: define operaciones del repositorio.
- **infrastructure/database**: implementación con Mongoose del repositorio y el esquema `file.schema.ts`.
- **infrastructure/storage/**: adaptadores a distintos proveedores (memoria, MinIO, S3).
- **presentation/controllers/file.controller.ts**: expone las rutas HTTP.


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

## Repositorio `FileRepository`

El repositorio principal del módulo se encuentra en
`src/modules/storage/infrastructure/database/repositories/file.repository.ts` y
es la implementación de `FileRepositoryInterface`. Está basado en Mongoose y se
encarga de las operaciones de persistencia sobre la entidad `File`.

Sus métodos más importantes son:

- `create(file: File)` – Guarda un nuevo archivo en la base de datos.
- `findById(id: string)` – Recupera un archivo por su identificador.
- `update(id: string, data: Partial<File>)` – Actualiza la información de un
  archivo existente.
- `delete(id: string)` – Elimina un registro de la base de datos.

```ts
@Injectable()
export class FileRepository implements FileRepositoryInterface {
    constructor(@InjectModel('File') private fileModel: Model<FileDocument>) {}

    async create(file: File): Promise<File> {
        const created = new this.fileModel(file);
        return created.save();
    }

    // ...otros métodos
}
```

## Controlador `FileController`

El controlador expone las rutas HTTP para interactuar con el servicio de
almacenamiento. Se ubica en
`src/modules/storage/presentation/controllers/file.controller.ts` y utiliza
`FileService` para ejecutar la lógica de negocio.

Los endpoints principales son:

- `POST /storage/:bucket` – Sube un archivo al bucket indicado.
- `PUT /storage/:id` – Reemplaza el archivo existente por uno nuevo.
- `DELETE /storage/:id` – Elimina un archivo guardado.

Cada ruta utiliza `FileInterceptor` para procesar el archivo recibido y luego
llama a los métodos del servicio correspondiente.

## Servicio `FileService`

El servicio principal se encuentra en `src/modules/storage/application/services/file.service.ts`.
Se encarga de coordinar el repositorio y el `FileStorageInterface` para realizar las acciones de subida, actualización y eliminación de archivos.

### Métodos
- `uploadFile(dto: CreateFileDto)` – Sube el archivo usando el almacenamiento configurado y guarda la metadata.
- `updateFile(dto: UpdateFileDto)` – Reemplaza un archivo existente. Necesita el identificador y el nuevo `file`.
- `deleteFile(id: string)` – Elimina el archivo de la base de datos y del almacenamiento.
- `getFile(id: string)` – Obtiene la informaci\xC3\xB3n del archivo almacenada en la base de datos.
- `downloadFile(id: string)` – Devuelve un `Buffer` con el contenido del archivo.

El servicio depende de la abstracción `FileStorageInterface`, la cual ofrece tres operaciones básicas:
- `uploadFile(file, bucket, path?, key?)` – Guarda el archivo y retorna su metadata.
- `deleteFile(bucket, key)` – Borra el archivo de su ubicaci\xC3\xB3n final.
- `getFile(bucket, key)` – Recupera el archivo como `Buffer`.

La implementación real se elige en `StorageModule` mediante la variable de entorno `STORAGE_DRIVER` (por ejemplo `memory` o `minio`).

De esta manera, los controladores o servicios de otros módulos solo interactún con `FileService`, sin importar dónde se almacenen físicamente los archivos.
