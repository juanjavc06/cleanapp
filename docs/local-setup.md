# Guía de ejecución local

## Requisitos previos

- Tener instalados **Node.js** y **npm**.

- Tener instalado **Docker** para levantar los servicios.
- Disponer de una instancia de **MongoDB** (se iniciará con Docker).
- Disponer de una instancia de **Minio** o compatible con S3 (se iniciará con Docker).

## Instalación del proyecto

```bash
npm install
```

## Iniciar los servicios de desarrollo

```bash
# Minio
docker run -d --name minio \
  -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=minio \
  -e MINIO_ROOT_PASSWORD=minio123 \
  quay.io/minio/minio:latest server /data --console-address ":9001"

# MongoDB
docker run -d --name mongodb -p 27017:27017 \
  mongo@sha256:3e8fd506d185ea100867c9da5f90414cee744d1545449038c60190f3fd3cc274
```

Una vez iniciados los contenedores, copia el archivo de ejemplo de variables de entorno:

```bash
cp ".env copy.ref" .env
```

Este archivo define la configuración necesaria para conectarse a MongoDB y Minio.

### Variables de entorno principales

En `.env` encontrarás variables como:

- `MONGO_URI`: cadena de conexión hacia la base de datos MongoDB.
- `STORAGE_DRIVER`: indica el tipo de almacenamiento; usa `minio` para emplear Minio.
- `MINIO_ENDPOINT` y `MINIO_PORT`: dirección y puerto donde corre Minio.
- `MINIO_ACCESS_KEY` y `MINIO_SECRET_KEY`: credenciales de acceso al servicio.
- `MINIO_PUBLIC_URL` y `BASE_STORAGE_URL`: URL pública para generar enlaces a los archivos.


## Ejecutar la aplicación

```bash
npm run start:dev
```

### Poblar datos de ejemplo

```bash
npm run seed
```

## Pruebas

```bash
npm run test          # unitarias
npm run test:e2e      # end to end
npm run test:cov      # cobertura
```

## Despliegue

```bash
npm run build
npm run start:prod
```

Para más detalles revisa la [documentación oficial de NestJS](https://docs.nestjs.com/deployment).
