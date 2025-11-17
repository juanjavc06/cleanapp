# Módulo de Tasks – Arquitectura y Flujo

Este documento describe la arquitectura del módulo de **tasks** en LeadConnect, la integración con **Redis + BullMQ**, el **WebSocket** para notificar estados, y el flujo de **frontend** con Sonner.

## 1. Objetivo del módulo

- Gestionar **tareas asíncronas** (por ahora, `project.create`).
- Registrar tareas en base de datos para trazabilidad.
- Ejecutar el trabajo pesado en background con **BullMQ + Redis**.
- Notificar al frontend vía **WebSocket** el estado de cada tarea.
- Mostrar en UI un **loader (Sonner)** mientras se ejecuta la tarea y un **success/error** al terminar.

---

## 2. Capas y organización (Clean Architecture)

### 2.1. Application (casos de uso / puertos)

Ruta base: `backend/src/modules/tasks/application/`

- **`services/task.service.ts`**
  - Caso de uso principal.
  - Dependencias:
    - `TaskRepository` (domain)
    - `OptionalTaskRepository` (domain)
    - `TaskQueuePort` (puerto abstracto de cola)
  - Responsabilidades:
    - `listAvailable()` → devuelve `OptionalTask` activas.
    - `getById(id)` → devuelve `Task` por id.
    - `enqueue(key, payload)`:
      1. Valida que exista una `OptionalTask` activa con `key`.
      2. Crea la entidad `Task` (`status: 'pending'`).
      3. Llama a `TaskQueuePort.enqueue(...)` con `name`, `taskId`, `projectId`, etc.
      4. Actualiza la `Task` a `status: 'queued'`.

- **`ports/task-queue.port.ts`**

  ```ts
  export abstract class TaskQueuePort {
    abstract enqueue(
      name: string,
      data: Record<string, any>,
      opts?: Record<string, any>,
    ): Promise<void>
  }
  ```

  - Application desconoce BullMQ/Redis. Solo sabe que existe algo que puede encolar tareas.

### 2.2. Domain

Ruta base: `backend/src/modules/tasks/domain/`

- **Entidades**
  - `entities/task.entity.ts`
    - `TaskProps`: `{ _id?, key, name, status, payload?, result?, error?, createdAt?, updatedAt? }`.
    - `TaskStatus`: `'pending' | 'queued' | 'processing' | 'completed' | 'failed'`.
  - `entities/optional-task.entity.ts`
    - `OptionalTaskProps`: `{ _id?, key, name, description?, active }`.

- **Repositorios abstractos**
  - `repositories/task.repository.ts`
  - `repositories/optional-task.repository.ts`

### 2.3. Infrastructure (BullMQ + Redis + Mongo)

Ruta base: `backend/src/modules/tasks/infrastructure/`

- **Schemas Mongo (Mongoose)**
  - `database/schemas/task.schema.ts`
  - `database/schemas/optional-task.schema.ts`

- **Repos Mongo**
  - `database/repositories/task.repository.ts` → `MongoTaskRepository`.
  - `database/repositories/optional-task.repository.ts` → `MongoOptionalTaskRepository`.

- **Cola BullMQ + Redis**

  Archivo: `infrastructure/queue/bullmq-task-queue.service.ts`

  ```ts
  @Injectable()
  export class BullmqTaskQueueService implements OnModuleDestroy, TaskQueuePort {
    constructor(
      private readonly tasks: TaskRepository,
      private readonly gateway: TasksGateway,
    ) {
      this.connection = new IORedis({
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT || 6379),
        password: process.env.REDIS_PASSWORD || undefined,
        maxRetriesPerRequest: null,
        enableReadyCheck: false,
      })

      this.queue = new Queue('tasks', { connection: this.connection })

      this.worker = new Worker(
        'tasks',
        async (job: Job) => {
          const taskId = job.data?.taskId as string | undefined
          const projectId = job.data?.projectId as string | undefined
          if (taskId) {
            await this.tasks.update(taskId, { status: 'processing' })
            this.gateway.emitTaskStatus({ taskId, projectId, status: 'processing' })
          }

          if (job.name === 'project.create') {
            // Simulación de trabajo pesado (~10s)
            await new Promise((resolve) => setTimeout(resolve, 10000))
          }

          if (taskId) {
            await this.tasks.update(taskId, { status: 'completed' })
            this.gateway.emitTaskStatus({ taskId, projectId, status: 'completed' })
          }
        },
        { connection: this.connection },
      )

      this.worker.on('failed', async (job: Job | undefined, err: Error) => {
        const taskId = job?.data?.taskId as string | undefined
        const projectId = job?.data?.projectId as string | undefined
        if (taskId) {
          await this.tasks.update(taskId, { status: 'failed', error: err.message })
          this.gateway.emitTaskStatus({
            taskId,
            projectId,
            status: 'failed',
            error: err.message,
          })
        }
      })
    }

    async enqueue(name: string, data: Record<string, any>, opts?: JobsOptions): Promise<void> {
      await this.queue.add(name, data, opts)
    }

    async onModuleDestroy() {
      await this.worker?.close()
      await this.queue.close()
      await this.connection.quit()
    }
  }
  ```

- Requiere **Redis** levantado (p.ej. via Docker):

  ```bash
  docker run --name redis-leadconnect -p 6379:6379 -d redis:7-alpine
  ```

### 2.4. Presentation (HTTP + WebSocket)

#### 2.4.1. Controller HTTP

`backend/src/modules/tasks/presentation/controllers/task.controller.ts`

- `GET /tasks/available` → lista de `OptionalTask` activas.
- `GET /tasks/:id` → detalle de una `Task`.

#### 2.4.2. WebSocket Gateway

`backend/src/modules/tasks/presentation/gateways/tasks.gateway.ts`

- Namespace: `/tasks`.
- Eventos:
  - `subscribe-task` → el cliente envía `{ taskId }` y se une a la "room" de ese task.
  - `task-status` → evento emitido por el servidor a esa room con:

    ```ts
    {
      taskId: string
      projectId?: string
      status: 'queued' | 'processing' | 'completed' | 'failed'
      error?: string
    }
    ```

- Método principal:

  ```ts
  emitTaskStatus(payload: TaskStatusPayload) {
    this.server.to(payload.taskId).emit('task-status', payload)
  }
  ```

### 2.5. TasksModule (ensamblado)

`backend/src/modules/tasks/task.module.ts`

- Importa Mongoose schemas.
- Declara:
  - `TaskService`
  - `TasksGateway`
  - `BullmqTaskQueueService` como implementación de `TaskQueuePort`
  - Repositorios Mongo.

Simplificado:

```ts
providers: [
  TaskService,
  TasksGateway,
  {
    provide: TaskQueuePort,
    useClass: BullmqTaskQueueService,
  },
  {
    provide: TaskRepository,
    useClass: MongoTaskRepository,
  },
  {
    provide: OptionalTaskRepository,
    useClass: MongoOptionalTaskRepository,
  },
],
exports: [TaskService],
```

---

## 3. Integración con Proyectos

Archivo clave: `backend/src/modules/projects/application/services/project.service.ts`

### 3.1. Crear Proyecto

Método `createProject`:

1. Sube imagen/banner mediante `FileService`.
2. Crea el `Project` en `ProjectRepository`.
3. Lanza scaffolding en background si `applyTemplate` y `categoryId` están definidos:

   ```ts
   const applyTemplate = (projectProps as any).applyTemplate
   const categoryId = projectProps.categoryId as string | undefined
   if (applyTemplate && categoryId) {
     setTimeout(() => {
       this.scaffolding.applyBlueprint({ projectId: (created as any)._id, categoryId })
     }, 0)
   }
   ```

4. Encola task `project.create` (no bloquea la respuesta HTTP):

   ```ts
   try {
     await this.taskService.enqueue('project.create', {
       projectId: (created as any)._id,
       categoryId,
     })
   } catch {
     // errores de encolado no rompen la creación principal
   }
   ```

El controller `POST /projects/create` sigue devolviendo el `Project` creado; la task se ejecuta en background.

---

## 4. Frontend – WebSocket + Sonner

### 4.1. Cliente de WebSocket

Archivo: `frontend/src/features/tasks/lib/tasks-socket.ts`

- Usa `socket.io-client`.
- Conecta a `${NEXT_PUBLIC_API_WS_URL}/tasks`.

```ts
import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getTasksSocket(): Socket {
  if (!socket) {
    const url = process.env.NEXT_PUBLIC_API_WS_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
    socket = io(`${url}/tasks`, {
      withCredentials: true,
    })
  }
  return socket
}
```

### 4.2. Hook `useTaskToaster`

Archivo: `frontend/src/features/tasks/hooks/use-task-toaster.ts`

- Props: `{ projectId?: string | null }`.
- Se conecta al socket y escucha `task-status`.
- Filtra por `payload.projectId === projectId`.
- Integra con Sonner:
  - `queued/processing` → `toast.loading('Creando proyecto...', { id: taskId })`.
  - `completed` → `toast.dismiss(taskId)` + `toast.success('Proyecto creado correctamente')`.
  - `failed` → `toast.dismiss(taskId)` + `toast.error(error || 'Error al crear el proyecto')`.

### 4.3. Integración en `ProjectDialog`

Archivo: `frontend/src/features/projects/components/project-dialog.tsx`

- Mantiene `createdProjectId` en estado local.
- Llama al hook:

  ```ts
  const [createdProjectId, setCreatedProjectId] = useState<string | null>(null)
  useTaskToaster({ projectId: createdProjectId })
  ```

- En el `handleSubmit`:

  ```ts
  const saved = project?._id
    ? await updateProject(project._id, formData)
    : await createProject(formData)

  if (!project?._id) {
    setCreatedProjectId((saved as any)?._id ?? null)
  }

  onSaved?.(saved)
  ```

- Resultado:
  - Al crear un nuevo proyecto, se guarda su `_id` en `createdProjectId`.
  - `useTaskToaster` escucha los eventos de tasks para ese `projectId` y maneja los toasts automáticamente.

---

## 5. Flujo end-to-end

1. Frontend envía `POST /projects/create` (con archivos y datos del formulario).
2. Backend crea el `Project` y encola `Task` `project.create`.
3. BullMQ + Redis procesan la cola:
   - `pending → queued → processing → completed/failed`.
   - Cada cambio actualiza el documento `Task` y emite `task-status` por WebSocket.
4. Frontend:
   - Usa `useTaskToaster` con `projectId` del proyecto recién creado.
   - Muestra `Sonner` en modo loading mientras la task está en `queued/processing`.
   - Al recibir `completed`, cierra el loader y muestra `success`.
   - Si recibe `failed`, cierra loader y muestra `error`.

Con esto queda documentado el diseño del módulo de tasks, la ubicación de **Redis + BullMQ en infraestructura**, el **WebSocket en presentación** y el flujo desde la creación de un proyecto hasta la notificación visual en el frontend.
