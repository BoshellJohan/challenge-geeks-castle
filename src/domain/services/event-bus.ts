export interface EventBus {
  emitAsync(eventName: string, payload: unknown): Promise<unknown[]>;
}

export const EVENT_BUS = Symbol('EventBus');
