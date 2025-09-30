import {
  WebSocketGateway,
  SubscribeMessage,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private readonly prisma: PrismaService) {
    // Only initialize Redis in production
    if (process.env.NODE_ENV === 'production') {
      const pubClient = createClient({
        url: `redis://${process.env.REDIS_HOST || 'localhost'}:6379`
      });
      const subClient = pubClient.duplicate();
      
      Promise.all([pubClient.connect(), subClient.connect()]).then(() => {
        this.server.adapter(createAdapter(pubClient, subClient));
      });
    }
  }

  async handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  async handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join')
  async handleJoin(client: Socket, payload: { name: string }) {
    client.data.name = payload.name;
    
    // Create email from name
    const email = `${payload.name.replace(/\s+/g, '.')}@chat.app`;
    
    // Create or find user in database
    let user = await this.prisma.user.findUnique({
      where: { email: email }
    });
    
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          name: payload.name,
          email: email
        }
      });
    }
    
    client.data.userId = user.id;
    this.server.emit('userJoined', { name: payload.name });
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(client: Socket, payload: { content: string }) {
    // Ensure user exists or create anonymous user
    if (!client.data.userId) {
      const anonymousEmail = `${client.id}@chat.app`;
      let anonymousUser = await this.prisma.user.findUnique({
        where: { email: anonymousEmail }
      });
      
      if (!anonymousUser) {
        anonymousUser = await this.prisma.user.create({
          data: {
            name: client.data.name || 'Anonymous',
            email: anonymousEmail
          }
        });
      }
      
      client.data.userId = anonymousUser.id;
    }
    
    const message = await this.prisma.message.create({
      data: {
        content: payload.content,
        userId: client.data.userId,
      },
      include: {
        user: true,
      },
    });

    this.server.emit('message', {
      id: message.id,
      content: message.content,
      user: { name: message.user.name },
      createdAt: message.createdAt,
    });
  }
}