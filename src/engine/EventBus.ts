import type { DialogueSceneDef, MoralAxis } from './MoralitySystem';

export type GameEventMap = {
  'journal:entry': {
    id: string;
    title: string;
    quote: string;
    mood: 'curious' | 'warm' | 'recoil' | 'courage' | 'memory';
  };
  'prompt:update': {
    label: string;
    actionKey: string;
    worldX: number;
    worldY: number;
  } | null;
  'memory:discovered': {
    id: string;
    title: string;
    text: string;
  };
  'shard:collected': {
    id: string;
    total: number;
    max: number;
  };
  'camera:letterbox': {
    amount: number; // 0 to 1
  };
  'camera:banner': {
    actLabel: string;
    title: string;
    subtitle: string;
  };
  'puddle:flash': {
    intensity: number;
  };
  'haptic:pulse': {
    style: 'light' | 'medium' | 'heavy';
  };
  'level:complete': {
    levelId: string;
  };
  'dialogue:open': {
    triggerId: string;
    scene: DialogueSceneDef;
  };
  'dialogue:close': void;
  'guardian:anchor': {
    anchored: boolean;
    separation: number;
  };
  'morality:update': {
    summary: string;
    dominant: MoralAxis | 'balanced';
  };
};

type Listener<T> = (payload: T) => void;

export class EventBus {
  private listeners = new Map<keyof GameEventMap, Set<Listener<never>>>();

  on<K extends keyof GameEventMap>(event: K, listener: Listener<GameEventMap[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as Listener<never>);
    return () => {
      set?.delete(listener as Listener<never>);
    };
  }

  emit<K extends keyof GameEventMap>(event: K, payload: GameEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const listener of set) {
      (listener as Listener<GameEventMap[K]>)(payload);
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}

