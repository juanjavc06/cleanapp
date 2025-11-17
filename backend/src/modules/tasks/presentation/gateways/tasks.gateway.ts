import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket } from '@nestjs/websockets'
import { Injectable, Logger } from '@nestjs/common'
import { Server, Socket } from 'socket.io'

interface TaskStatusPayload {
  taskId: string
  projectId?: string
  status: 'queued' | 'processing' | 'completed' | 'failed'
  error?: string
}

@WebSocketGateway({
  namespace: '/tasks',
  cors: {
    origin: true,
    credentials: true,
  },
})
@Injectable()
export class TasksGateway {
  @WebSocketServer()
  server: Server

  private readonly logger = new Logger(TasksGateway.name)

  @SubscribeMessage('subscribe-task')
  handleSubscribeTask(
    @MessageBody() data: { taskId: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!data?.taskId) return
    client.join(data.taskId)
  }

  emitTaskStatus(payload: TaskStatusPayload) {
    if (!this.server) return
    this.server.to(payload.taskId).emit('task-status', payload)
  }
}
