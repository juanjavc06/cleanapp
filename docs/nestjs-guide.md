# Guía de NestJS de la plataforma

Esta guía describe los conceptos básicos de NestJS aplicados a este proyecto y cómo se organiza el código siguiendo un enfoque modular y de Domain-Driven Design (DDD).

## 1. Básicos de NestJS

El punto de entrada `AppModule` importa los módulos principales que conforman la aplicación:

```ts
import { Module } from '@nestjs/common';
import { RolesModule } from './modules/roles/role.module';
import { StorageModule } from './modules/storage/storage.module';
import { UserModule } from './modules/users/user.module';
import { AuthModule } from './modules/auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGO_URI ?? 'mongodb://localhost/leadconnect'),
    RolesModule,
    StorageModule,
    UserModule,
    AuthModule,
  ],
})
export class AppModule {}
```

Cada característica se encapsula en un **módulo**. Los módulos declaran sus controladores, proveedores y dependencias mediante el decorador `@Module`. Por ejemplo, `UserModule` define sus dependencias y proveedores de la siguiente manera:

```ts
@Module({
    imports: [
        MongooseModule.forFeature([
            { name: 'User', schema: UserSchema }
        ]),
        StorageModule,
        forwardRef(() => AuthModule),
    ],
    controllers: [
        UserController,
    ],
    providers: [
        UserService,
        UserExportService,
        {
            provide: 'AVATAR_STORAGE_LOCATION',
            useValue: StorageLocations.User.Avatar,
        },
        {
            provide: UserRepository,
            useClass: MongoUserRepository,
        },
    ],
    exports: [UserService, UserRepository, UserExportService],
})
export class UserModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(ValidateSessionMiddleware).forRoutes(UserController);
    }
}
```

Aquí se observa el uso de **inyección de dependencias** mediante los tokens `provide` y `useClass`, así como la incorporación de middlewares.

## 2. DDD y separación modular

Cada módulo sigue un patrón inspirado en Domain‑Driven Design. Dentro de `src/modules/<modulo>` se encuentran cuatro carpetas principales:

- `domain`: entidades y repositorios de dominio.
- `application`: servicios, DTOs y lógica de casos de uso.
- `infrastructure`: implementaciones concretas como esquemas de base de datos o adaptadores externos.
- `presentation`: controladores y cualquier capa de entrega.

Por ejemplo, el módulo de autenticación está organizado así:

```
src/modules/auth
├── application
│   ├── dto
│   ├── middlewares
│   └── services
├── domain
├── infrastructure
└── presentation
```

Esta estructura permite mantener la independencia y reutilización de cada módulo. Los servicios de la capa `application` interactúan con **interfaces** definidas en `domain`, lo que facilita reemplazar la infraestructura real por otra (por ejemplo, pruebas unitarias con repositorios en memoria).

## 3. Decoradores usados

Los decoradores son una parte clave de NestJS y se utilizan extensamente en el proyecto:

- `@Module` para definir módulos.
- `@Injectable` para servicios y repositorios, habilitando la inyección de dependencias.
- `@Controller` para declarar controladores de rutas.
- Decoradores de método HTTP como `@Get`, `@Post`, `@Put` y `@Delete` en los controladores.
- Decoradores de parámetros como `@Body`, `@Param`, `@Query`, `@UploadedFile` y `@Res`.
- `@UseInterceptors` para aplicar interceptores, por ejemplo `FileInterceptor` para manejar archivos en rutas.
- Decoradores de Mongoose como `@Schema`, `@Prop` e `@InjectModel` para definir y acceder a esquemas.

Un ejemplo de controlador utilizando varios decoradores es `UserController`:

```ts
@Controller('users')
export class UserController {
    constructor(
        private readonly userService: UserService,
        private readonly userExportService: UserExportService,
    ) { }

    @Post('')
    getUsers(@Body() query: PaginationQueryDto<UserFiltersDto>): Promise<PaginatedResult<User>> {
        return this.userService.getUsers(query);
    }

    @Post('/create')
    @HttpCode(HttpStatus.CREATED)
    @UseInterceptors(FileInterceptor('avatar'))
    async createUser(
        @UploadedFile() avatar: Express.Multer.File,
        @Body() createdUser: CreateUserDto,
    ) {
        return this.userService.createUser(createdUser, avatar);
    }
}
```

Estos decoradores permiten declarar de forma declarativa el comportamiento de cada ruta y las dependencias requeridas.

---
## 4. ¿Qué es un módulo?
Un **módulo** en NestJS es una clase decorada con `@Module`. Sirve para agrupar
controladores y proveedores que pertenecen a la misma característica de la
aplicación. Los módulos ayudan a mantener organizado el código y a definir los
límites de cada parte de la plataforma.

Un ejemplo real es `UserModule`:
```ts
@Module({
    imports: [
        MongooseModule.forFeature([
            { name: 'User', schema: UserSchema }
        ]),
        StorageModule,
        forwardRef(() => AuthModule),
    ],
    controllers: [
        UserController,
    ],
    providers: [
        UserService,
        UserExportService,
        {
            provide: 'AVATAR_STORAGE_LOCATION',
            useValue: StorageLocations.User.Avatar,
        },
        {
            provide: UserRepository,
            useClass: MongoUserRepository,
        },
    ],
    exports: [UserService, UserRepository, UserExportService],
})
export class UserModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(ValidateSessionMiddleware).forRoutes(UserController);
    }
}
```
En el fragmento anterior se aprecian las propiedades `imports`, `controllers`,
`providers` y `exports` que definen cómo se construye el módulo.

## 5. Controladores, proveedores y dependencias
- **Controlador**: clase decorada con `@Controller` que define rutas HTTP. El
  controlador delega el trabajo a los servicios de su módulo. Ejemplo de
  `UserController`:
  ```ts
  @Controller('users')
  export class UserController {
      constructor(
          private readonly userService: UserService,
          private readonly userExportService: UserExportService,
      ) { }
  }
  ```
- **Proveedor**: clase o valor que puede inyectarse en otros componentes.
  `UserService` es un proveedor marcado con `@Injectable` y registrado en
  `providers` dentro de `UserModule`.
- **Dependencia**: cualquier proveedor que un componente necesita para
  funcionar. NestJS las resuelve a través de la inyección de dependencias.

## 6. `MongooseModule` y cómo se usa
`MongooseModule` es el módulo oficial de NestJS para integrar Mongoose (ODM para
MongoDB). Se importa a nivel global con `forRoot` para establecer la conexión y
con `forFeature` dentro de cada módulo para registrar los esquemas que le
corresponden. En `UserModule` se registró el esquema `User`:
```ts
MongooseModule.forFeature([
    { name: 'User', schema: UserSchema }
])
```
Posteriormente, los repositorios pueden inyectar el modelo con `@InjectModel`.

## 7. Tokens `provide` y `useClass`
Al declarar un proveedor se puede usar la sintaxis:
```ts
{ provide: UserRepository, useClass: MongoUserRepository }
```
`provide` define el token de inyección (puede ser una clase o un string) y
`useClass` especifica la implementación concreta. Así, otros servicios pueden
solicitar `UserRepository` sin conocer la clase exacta que lo implementa.

## 8. Entidades, repositorios, aplicación y DTOs
- **Entidad**: representación de un concepto del dominio. `User` es una entidad y
  se define en `user.entity.ts`:
  ```ts
  export class User {
      constructor(
          public _id: string,
          public name: string,
          public familyName: string,
          public email: string,
          public password: string,
          public avatar: File | null,
          public color: string,
          public active: boolean,
          public readonly rol_id: string,
      ) {}
  }
  ```
- **Repositorio de dominio**: interfaz que declara las operaciones de
  persistencia sobre la entidad. Por ejemplo `UserRepository`:
  ```ts
  export abstract class UserRepository {
      abstract create(user: User): Promise<User>;
      abstract findAll(): Promise<User[]>;
      abstract findById(id: string): Promise<User | null>;
      // ...otros métodos
  }
  ```
- **Aplicación / Casos de uso**: la capa `application` contiene los servicios que
  implementan la lógica de negocio y coordinan los repositorios. En
  `UserService` se define el caso de uso `createUser`, que recibe un DTO y
  crea la entidad:
  ```ts
  async createUser(userProps: UserProps, file?: Express.Multer.File): Promise<User> {
      const userExists = await this.userRepository.findByEmail(userProps.email);
      if (userExists) throw new ConflictException(new UserAlreadyExistsError().message);
      const hashed = await hashPassword(userProps.password);
      const userCreated = await this.userRepository.create(
          User.create({ ...userProps, password: hashed }),
      );
      if (file) {
          const userAvatar = await this.setAvatar(userCreated._id, file);
          userCreated.avatar = userAvatar?.avatar ?? null;
      }
      return userCreated;
  }
  ```
- **DTO (Data Transfer Object)**: objetos simples que definen la forma de los
  datos recibidos o enviados. `CreateUserDto` es un ejemplo:
  ```ts
  export class CreateUserDto {
      @IsString()
      name: string;
      @IsString()
      familyName: string;
      @IsEmail()
      email: string;
      // ...resto de campos
  }
  ```

## 9. Adaptadores e implementaciones externas
Cuando la aplicación necesita interactuar con servicios externos se utilizan
adaptadores. El `StorageModule` expone la interfaz
`FileStorageInterface` y provee distintas implementaciones como
`MinioStorageAdapter` o `InMemoryStorageAdapter`:
```ts
export class MinioStorageAdapter implements FileStorageInterface {
    private client: Client;
    // ...configuración del cliente
}
```
```ts
export class InMemoryStorageAdapter implements FileStorageInterface {
    private store = new Map<string, Buffer>();
}
```
Al registrar el proveedor en el módulo se decide qué clase utilizar según la
variable de entorno `STORAGE_DRIVER`.

## 10. Capa de presentación y controladores
La carpeta `presentation` contiene los controladores y cualquier otra capa de
entrega (por ejemplo, GraphQL o WebSockets). Los controladores definen las rutas
HTTP y transforman las peticiones en llamadas a los casos de uso. Parte de
`UserController` muestra varios decoradores que definen sus endpoints:
```ts
@Controller('users')
export class UserController {
    constructor(
        private readonly userService: UserService,
        private readonly userExportService: UserExportService,
    ) {}
    @Post('')
    getUsers(@Body() query: PaginationQueryDto<UserFiltersDto>): Promise<PaginatedResult<User>> {
        return this.userService.getUsers(query);
    }
}
```

Con estos conceptos, cada módulo mantiene su independencia y una clara
responsabilidad, facilitando el mantenimiento de la plataforma.
