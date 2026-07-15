import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EventBus } from '../../domain/services/event-bus';

@Injectable()
export class NestEventBus implements EventBus {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  emitAsync(eventName: string, payload: unknown): Promise<unknown[]> {
    return this.eventEmitter.emitAsync(eventName, payload);
  }
}
