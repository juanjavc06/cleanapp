# Guía de ejecución local

## Requisitos previos

- Tener instalados **Node.js** y **npm**.
- Tener instalado **Docker**.
- Contar con una instancia de **MongoDB** (puede ejecutarse en Docker).
- Contar con una instancia de **Minio** o compatible con S3 (puede ejecutarse en Docker).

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
