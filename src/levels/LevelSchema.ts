import type { DialogueSceneDef } from '../engine/MoralitySystem';

export interface PlatformDef {
  id?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind?: 'ground' | 'beam' | 'ledge' | 'ruin' | 'wall';
  passable?: boolean;
  destructible?: boolean;
  gateId?: string;
}

export interface SpectralPlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MovableCrateDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PressurePlateDef {
  id: string;
  x: number;
  y: number;
  w: number;
  targetGateId: string;
}

export interface CircuitSwitchDef {
  id: string;
  x: number;
  y: number;
  targetGateId?: string;
  label: string;
}

export interface SentinelDef {
  id: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
}

export interface PuddleDef {
  id: string;
  x: number;
  y: number;
  w: number;
  preFlashVision?: boolean;
}

export interface MemoryEcoDef {
  id: string;
  x: number;
  y: number;
  title: string;
  text: string;
  journalQuote: string;
}

export interface ShardDef {
  id: string;
  x: number;
  y: number;
}

export interface PropDef {
  kind: 'car' | 'lampPost' | 'sign' | 'rubble' | 'bush' | 'treeDead' | 'ruinArch' | 'billboard';
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  customTexture?: string;
}

export interface DialogueTriggerDef {
  id: string;
  x: number;
  y: number;
  radius?: number;
  promptLabel: string;
  scene: DialogueSceneDef;
}

export interface CameraZone {
  id: string;
  x: number;
  w: number;
  zoom?: number;
  lookAtX?: number;
  lookAtY?: number;
  offsetY?: number;
  pullStrength?: number;
  letterbox?: number;
  oneShot?: boolean;
  holdDuration?: number;
  journalTrigger?: {
    id: string;
    title: string;
    quote: string;
    mood: 'curious' | 'warm' | 'recoil' | 'courage' | 'memory';
  };
}

export interface CustomArtOverrides {
  sky?: string;
  farMountains?: string;
  midRuins?: string;
  nearBg?: string;
  foreground?: string;
  playerSprite?: string;
}

export interface LevelDefinition {
  id: string;
  act: 1 | 2 | 3 | 4 | 5;
  actLabel: string;
  actTitle: string;
  sceneName: string;
  width: number;
  height: number;
  groundY: number;
  spawn: { x: number; y: number };
  windBase: number;
  platforms: PlatformDef[];
  spectralPlatforms: SpectralPlatformDef[];
  movables: MovableCrateDef[];
  plates: PressurePlateDef[];
  switches: CircuitSwitchDef[];
  sentinels: SentinelDef[];
  puddles: PuddleDef[];
  props: PropDef[];
  memories: MemoryEcoDef[];
  shards: ShardDef[];
  cameraZones: CameraZone[];
  dialogues?: DialogueTriggerDef[];
  exit: { x: number; y: number; label: string };
  artOverrides?: CustomArtOverrides;
}
