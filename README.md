<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">Un framework <a href="http://nodejs.org" target="_blank">Node.js</a> progresivo para crear aplicaciones del lado del servidor eficientes y escalables.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Descripción

Repositorio inicial de [Nest](https://github.com/nestjs/nest) con TypeScript.

## Requisitos previos

- Tener instalados **Node.js** y **npm**.
- Tener instalado **Docker**.
- Contar con una instancia de **MongoDB** en funcionamiento (puede ejecutarse en Docker).
- Contar con una instancia de **Minio** (o compatible con S3) en funcionamiento (puede ejecutarse en Docker).

## Instalación del proyecto

```bash
$ npm install
```

## Compilar y ejecutar el proyecto

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Ejecución local

1. Copia `.env copy.ref` a `.env` y ajusta las variables a tu entorno.
2. Instala las dependencias con `npm install`.
3. Asegúrate de tener Docker instalado y levanta las instancias de **Minio** y **MongoDB** con:

   ```bash
   docker run -d --name minio \
     -p 9000:9000 -p 9001:9001 \
     -e MINIO_ROOT_USER=minio \
     -e MINIO_ROOT_PASSWORD=minio123 \
     quay.io/minio/minio:latest server /data --console-address ":9001"

   docker run -d --name mongodb -p 27017:27017 \
     mongo@sha256:3e8fd506d185ea100867c9da5f90414cee744d1545449038c60190f3fd3cc274
   ```
4. Ejecuta la aplicación en modo desarrollo:

```bash
$ npm run start:dev
```

### Poblar datos de ejemplo

Ejecuta el script de semillas para crear roles y usuarios por defecto:

```bash
$ npm run seed
```

## Ejecutar pruebas

```bash
# pruebas unitarias
$ npm run test

# pruebas e2e
$ npm run test:e2e

# cobertura
$ npm run test:cov
```

## Despliegue

Para un despliegue básico compila el proyecto y ejecuta la versión generada:

```bash
$ npm run build
$ npm run start:prod
```

Si necesitas información más detallada, revisa la [documentación oficial](https://docs.nestjs.com/deployment).

## Recursos

Algunos enlaces útiles cuando trabajes con NestJS:

- Consulta la [documentación de NestJS](https://docs.nestjs.com) para conocer más del framework.
- Si tienes preguntas o necesitas soporte, visita nuestro [canal de Discord](https://discord.gg/G7Qnnhy).
- Para profundizar con material práctico, revisa nuestros [cursos oficiales](https://courses.nestjs.com/).
- Despliega tu aplicación en AWS con ayuda de [NestJS Mau](https://mau.nestjs.com).
- Visualiza el grafo de tu aplicación en tiempo real con [NestJS Devtools](https://devtools.nestjs.com).
- ¿Necesitas ayuda profesional? Consulta nuestro [soporte empresarial](https://enterprise.nestjs.com).
- Síguenos en [X](https://x.com/nestframework) y [LinkedIn](https://linkedin.com/company/nestjs) para estar al día.
- ¿Buscas trabajo o tienes vacantes? Revisa nuestro [tablero de empleos](https://jobs.nestjs.com).

## Soporte

Nest es un proyecto de código abierto con licencia MIT. Puede crecer gracias a los patrocinadores y a la comunidad. Si deseas apoyar, puedes [leer más aquí](https://docs.nestjs.com/support).

## Mantente en contacto

- Autor - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Sitio web - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## Licencia

Nest se distribuye bajo la [licencia MIT](https://github.com/nestjs/nest/blob/master/LICENSE).
