export type EventType =
  | 'COLLISION' // 发生碰撞
  | 'ENTER_AREA' // 进入区域
  | 'LEAVE_AREA' // 离开区域
  | 'GEAR_CHANGE' // 换挡事件
  | 'STALL'; // 熄火事件

// 为每种事件类型定义具体的 data 结构
export interface CollisionEventData {
  objectId: string;
  impactForce?: number;
}

export interface AreaEventData {
  areaId: string;
  areaType?: string;
}

export interface GearChangeEventData {
  fromGear: number;
  toGear: number;
}

export interface StallEventData {
  reason: 'clutch_dump' | 'low_rpm' | 'overload';
  rpm?: number;
}

// 基础事件接口
interface BaseGameEvent {
  type: EventType;
  timestamp: number;
  objectId?: string;
}

// 类型安全的事件定义
export interface CollisionEvent extends BaseGameEvent {
  type: 'COLLISION';
  data?: CollisionEventData;
}

export interface EnterAreaEvent extends BaseGameEvent {
  type: 'ENTER_AREA';
  data?: AreaEventData;
}

export interface LeaveAreaEvent extends BaseGameEvent {
  type: 'LEAVE_AREA';
  data?: AreaEventData;
}

export interface GearChangeEvent extends BaseGameEvent {
  type: 'GEAR_CHANGE';
  data?: GearChangeEventData;
}

export interface StallEvent extends BaseGameEvent {
  type: 'STALL';
  data?: StallEventData;
}

// 导出联合类型供外部使用
export type GameEvent =
  | CollisionEvent
  | EnterAreaEvent
  | LeaveAreaEvent
  | GearChangeEvent
  | StallEvent;
