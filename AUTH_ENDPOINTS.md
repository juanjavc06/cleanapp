# Guía de autenticación y endpoints

Este documento describe cómo iniciar sesión, recuperar contraseña y una lista de los endpoints disponibles en la API.

## Inicio de sesión

Envía una petición **POST** a `/auth/login` con el siguiente cuerpo JSON:

```json
{
  "email": "usuario@ejemplo.com",
  "password": "contraseña",
  "keepSession": true
}
```

Si las credenciales son correctas la respuesta incluirá un `token` y el objeto `user`. Cuando se usa `keepSession` también se enviará un `refreshToken` en una cookie.

Para cerrar sesión utiliza **POST** `/auth/logout` enviando el identificador de la sesión:

```json
{
  "sessionId": "id-de-sesion"
}
```

## Recuperar contraseña

1. Solicita la recuperación con **POST** `/auth/recovery`:

```json
{
  "email": "usuario@ejemplo.com"
}
```

El sistema enviará un correo con un token y además lo devuelve en la respuesta.

2. Cambia la contraseña utilizando **POST** `/auth/reset`:

```json
{
  "email": "usuario@ejemplo.com",
  "password": "nuevaContraseña",
  "token": "token-obtenido"
}
```

## Endpoints disponibles

### Auth
- `POST /auth/login` – Iniciar sesión
- `POST /auth/logout` – Cerrar sesión
- `POST /auth/recovery` – Solicitar recuperación de contraseña
- `POST /auth/reset` – Restablecer contraseña

### Usuarios
- `POST /users` – Crear usuario
- `GET /users` – Listar usuarios
- `GET /users/:id` – Obtener usuario por ID
- `PUT /users/:id` – Actualizar usuario
- `DELETE /users/:id` – Eliminar usuario
- `GET /users/:id/avatar` – Obtener avatar
- `PUT /users/:id/avatar` – Subir o actualizar avatar
- `DELETE /users/:id/avatar` – Eliminar avatar

### Roles
- `GET /roles` – Listar roles (paginado con `page` y `limit`)
- `POST /roles` – Crear rol
- `GET /roles/:id` – Obtener rol
- `PUT /roles/:id` – Actualizar rol
- `DELETE /roles/:id` – Eliminar rol
- `GET /roles/permissions` – Listar permisos

### Storage
- `POST /storage/:bucket` – Subir archivo
- `PUT /storage/:id` – Actualizar archivo
- `DELETE /storage/:id` – Eliminar archivo

## Ejemplos por endpoint

### POST /auth/login
**Solicitud**
```http
POST /auth/login HTTP/1.1
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "contraseña"
}
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{
  "token": "jwt-token",
  "user": {
    "id": 1,
    "name": "Usuario Ejemplo",
    "email": "usuario@ejemplo.com"
  }
}
```
**Posible error**
```http
HTTP/1.1 401 Unauthorized
{
  "statusCode": 401,
  "message": "Credenciales inválidas"
}
```

### POST /auth/logout
**Solicitud**
```http
POST /auth/logout HTTP/1.1
Content-Type: application/json

{
  "sessionId": "id-de-sesion"
}
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{}
```
**Posible error**
```http
HTTP/1.1 400 Bad Request
{
  "statusCode": 400,
  "message": "Sesión no válida"
}
```

### POST /auth/recovery
**Solicitud**
```http
POST /auth/recovery HTTP/1.1
Content-Type: application/json

{
  "email": "usuario@ejemplo.com"
}
```
**Respuesta exitosa**
```http
HTTP/1.1 201 Created
{
  "token": "hash-del-token"
}
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "Usuario no encontrado"
}
```

### POST /auth/reset
**Solicitud**
```http
POST /auth/reset HTTP/1.1
Content-Type: application/json

{
  "email": "usuario@ejemplo.com",
  "password": "nuevaContraseña",
  "token": "hash-del-token"
}
```
**Respuesta exitosa**
```http
HTTP/1.1 201 Created
true
```
**Posible error**
```http
HTTP/1.1 401 Unauthorized
{
  "statusCode": 401,
  "message": "Token inválido"
}
```

### POST /users
**Solicitud**
```http
POST /users HTTP/1.1
Content-Type: application/json

{
  "name": "Nombre",
  "familyName": "Apellido",
  "email": "user@example.com",
  "password": "pass",
  "color": "#ff0000",
  "rol_id": "id-rol"
}
```
**Respuesta exitosa**
```http
HTTP/1.1 201 Created
{
  "id": "id-generado",
  "name": "Nombre",
  "email": "user@example.com"
}
```
**Posible error**
```http
HTTP/1.1 409 Conflict
{
  "statusCode": 409,
  "message": "Usuario ya existe"
}
```

### GET /users
**Solicitud**
```http
GET /users HTTP/1.1
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
[ {
  "id": "1",
  "name": "User 1"
} ]
```
**Posible error**
```http
HTTP/1.1 500 Internal Server Error
```

### GET /users/:id
**Solicitud**
```http
GET /users/123 HTTP/1.1
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{
  "id": "123",
  "name": "User"
}
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "User 123 no encontrado"
}
```

### PUT /users/:id
**Solicitud**
```http
PUT /users/123 HTTP/1.1
Content-Type: application/json

{
  "name": "Nuevo nombre"
}
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{
  "id": "123",
  "name": "Nuevo nombre"
}
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "User 123 no encontrado"
}
```

### DELETE /users/:id
**Solicitud**
```http
DELETE /users/123 HTTP/1.1
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{
  "id": "123"
}
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "User 123 no encontrado"
}
```

### GET /users/:id/avatar
**Solicitud**
```http
GET /users/123/avatar HTTP/1.1
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
(binary image data)
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "Avatar no encontrado"
}
```

### PUT /users/:id/avatar
**Solicitud**
```http
PUT /users/123/avatar HTTP/1.1
Content-Type: multipart/form-data
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{
  "id": "123",
  "avatar": "url/nueva"
}
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "User 123 no encontrado"
}
```

### DELETE /users/:id/avatar
**Solicitud**
```http
DELETE /users/123/avatar HTTP/1.1
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{
  "id": "123"
}
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "User 123 no encontrado"
}
```

### GET /roles
**Solicitud**
```http
GET /roles?page=1&limit=10 HTTP/1.1
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
[ { "id": "1", "name": "Admin" } ]
```
**Posible error**
```http
HTTP/1.1 500 Internal Server Error
```

### POST /roles
**Solicitud**
```http
POST /roles HTTP/1.1
Content-Type: application/json

{
  "name": "Editor",
  "description": "Puede editar",
  "permissions": []
}
```
**Respuesta exitosa**
```http
HTTP/1.1 201 Created
{
  "id": "id-rol",
  "name": "Editor"
}
```
**Posible error**
```http
HTTP/1.1 409 Conflict
{
  "statusCode": 409,
  "message": "El rol ya existe"
}
```

### GET /roles/:id
**Solicitud**
```http
GET /roles/abc HTTP/1.1
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{
  "id": "abc",
  "name": "Rol"
}
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "Role abc no encontrado"
}
```

### PUT /roles/:id
**Solicitud**
```http
PUT /roles/abc HTTP/1.1
Content-Type: application/json

{
  "name": "Nuevo rol"
}
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{
  "id": "abc",
  "name": "Nuevo rol"
}
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "Role abc no encontrado"
}
```

### DELETE /roles/:id
**Solicitud**
```http
DELETE /roles/abc HTTP/1.1
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{
  "id": "abc"
}
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "Role abc no encontrado"
}
```

### GET /roles/permissions
**Solicitud**
```http
GET /roles/permissions HTTP/1.1
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
[ "read", "write" ]
```
**Posible error**
```http
HTTP/1.1 500 Internal Server Error
```

### POST /storage/:bucket
**Solicitud**
```http
POST /storage/profile HTTP/1.1
Content-Type: multipart/form-data
```
**Respuesta exitosa**
```http
HTTP/1.1 201 Created
{
  "id": "file-id",
  "url": "https://..."
}
```
**Posible error**
```http
HTTP/1.1 400 Bad Request
{
  "statusCode": 400,
  "message": "Archivo inválido"
}
```

### PUT /storage/:id
**Solicitud**
```http
PUT /storage/file-id HTTP/1.1
Content-Type: multipart/form-data
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{
  "id": "file-id",
  "url": "https://..."
}
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "File file-id not found"
}
```

### DELETE /storage/:id
**Solicitud**
```http
DELETE /storage/file-id HTTP/1.1
```
**Respuesta exitosa**
```http
HTTP/1.1 200 OK
{
  "id": "file-id"
}
```
**Posible error**
```http
HTTP/1.1 404 Not Found
{
  "statusCode": 404,
  "message": "File file-id not found"
}
```
