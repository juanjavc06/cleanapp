# Gu\xC3\xADa de la Plataforma

Este documento resume el funcionamiento actual de los m\xC3\xB3dulos de la aplicaci\xC3\xB3n y describe las operaciones b\xC3\xA1sicas que exponen.

## 1. Autenticaci\xC3\xB3n

El m\xC3\xB3dulo de **auth** se encuentra en `src/modules/auth`. Utiliza las librer\xC3\xADas:

- **bcrypt** para el hash y comparaci\xC3\xB3n de contrase\xC3\xB1as (`src/shared/utils/password-hash.ts`).
- **jsonwebtoken** para la generaci\xC3\xB3n de tokens JWT (`AuthService.token`).
- **crypto** para generar cadenas aleatorias al recuperar contrase\xC3\xB1a.
- **class-validator** para validar los DTOs de entrada.
- **mongoose** para persistir sesiones y tokens en la base de datos.

### Proceso de inicio de sesi\xC3\xB3n
1. `AuthController.login` recibe las credenciales (`LoginDto`) y delega en `AuthService.login`.
2. `AuthService.login` verifica el usuario y contrase\xC3\xB1a mediante `UserRepository` y `comparePassword`.
3. Se registra el intento de sesi\xC3\xB3n (`SessionAttemptRepository`) y se crea una sesi\xC3\xB3n en `SessionRepository`.
4. Se genera un JWT con `jsonwebtoken` y se retorna al cliente. Si se pidi\xC3\xB3 "mantener sesi\xC3\xB3n" se env\xC3\xADa adem\xC3\xA1s un `refreshToken` en una cookie.

### Recuperaci\xC3\xB3n de contrase\xC3\xB1a
1. `AuthController.recovery` llama a `AuthService.recovery`, el cual crea un registro `PasswordForgot` con un hash temporal.
2. Se genera un token aleatorio y se env\xC3\xADa por correo (mediante `nodemailer`).
3. `AuthController.reset` usa `AuthService.updatePassword`, que valida el token y actualiza la contrase\xC3\xB1a usando `hashPassword`.

### Otros m\xC3\xA9todos
- `logout`: invalida la sesi\xC3\xB3n actual en `SessionRepository`.

## 2. Usuarios

El m\xC3\xB3dulo de **users** (`src/modules/users`) ofrece operaciones CRUD y listados paginados.

### Servicios principales (`UserService`)
- `createUser(dto, avatar?)` – Crea un usuario, validando que el correo no exista y almacenando opcionalmente la imagen de avatar mediante `FileService`.
- `findAllUsers()` – Lista todos los usuarios.
- `getUsers(query)` – Devuelve una lista paginada seg\xC3\xBAn `PaginationQueryDto` y filtros (`UserFiltersDto`). Soporta ordenamiento con `prepareSortArgument`.
- `findUserById(id)` – Obtiene un usuario por su identificador.
- `updateUser(id, data, avatar?)` – Actualiza los campos permitidos y gestiona el avatar.
- `deleteUser(id)` – Elimina el registro y su avatar asociado.
- `setAvatar(id, file)` y `deleteAvatar(id)` – Manejo de archivos usando `FileService`.
- `getAvatar(id)` – Devuelve el binario del avatar almacenado.

## 3. Roles

El m\xC3\xB3dulo de **roles** (`src/modules/roles`) gestiona los permisos del sistema.

### Servicios principales (`RoleService`)
- `createRole(dto)` – Crea un nuevo rol; evita duplicados lanzando `RoleAlreadyExistsError`.
- `findAllRoles()` – Lista todos los roles.
- `findRoleById(id)` – Obtiene un rol por id.
- `updateRole(id, dto)` – Actualiza un rol existente.
- `deleteRole(id)` – Elimina un rol.
- `getRoles(query)` – Devuelve roles paginados seg\xC3\xBAn filtros (`RoleFiltersDto`) y ordenamientos.

Los permisos disponibles se definen en `permissions.entity.ts`.

## 4. Storage

El m\xC3\xB3dulo de **storage** (`src/modules/storage`) abstrae el manejo de archivos. El servicio `FileService` delega en una implementaci\xC3\xB3n de `FileStorageInterface` (memoria, MinIO, etc.).

### Servicios principales (`FileService`)
- `uploadFile(dto)` – Sube un archivo y guarda la metadata en `FileRepository`.
- `updateFile(dto)` – Sustituye un archivo existente.
- `deleteFile(id)` – Borra el archivo f\xC3\xADsico y el registro.
- `getFile(id)` – Obtiene la informaci\xC3\xB3n del archivo.
- `downloadFile(id)` – Devuelve el contenido en `Buffer`.

## 5. Utilidades de paginaci\xC3\xB3n y ordenamiento
Los DTOs `PaginationQueryDto` y `PaginationMeta` (en `src/shared/application/dtos`) permiten enviar `page`, `limit`, `search`, `filters` y `sorts`. La funci\xC3\xB3n `prepareSortArgument` convierte el arreglo de ordenaci\xC3\xB3n a un formato compatible con Mongoose.

En cada repositorio se utiliza este DTO para retornar un `PaginatedResult<T>` con los metadatos de paginaci\xC3\xB3n.

---
Con esta gu\xC3\xADa puedes identificar los archivos principales de cada m\xC3\xB3dulo y c\xC3\xB3mo interact\xC3\xBAan entre s\xC3\xAD para cubrir las operaciones b\xC3\xA1sicas de autenticaci\xC3\xB3n, gesti\xC3\xB3n de usuarios, roles y almacenamiento de archivos.
