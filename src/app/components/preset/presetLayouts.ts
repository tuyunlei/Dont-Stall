import { ControlAction } from '../../../config/controls';

export interface KeySlot {
  action: ControlAction;
  colStart: number;
  colSpan: number;
  labelKey: string;
  colorClass?: string;
  labelColorClass?: string;
}

export type KeyboardRow = KeySlot[];
export type KeyboardLayout = KeyboardRow[];

/**
 * WASD Layout Configuration (Grid System)
 * Grid System: 24 Columns.
 * Standard Key Width: 4 columns.
 * Row Stagger: 2 columns (0.5 key width).
 */
export const WASD_LAYOUT_CONFIG: KeyboardLayout = [
  // Row 1: Q(Dn) W(Thr) E(Up) R(Rst)
  [
    { action: ControlAction.SHIFT_DOWN, labelKey: 'label.shift_down', colStart: 3, colSpan: 4 },
    {
      action: ControlAction.THROTTLE,
      labelKey: 'label.thr',
      colStart: 7,
      colSpan: 4,
      colorClass: 'bg-slate-200 dark:bg-slate-600 border-b-blue-400',
      labelColorClass: 'text-blue-500',
    },
    { action: ControlAction.SHIFT_UP, labelKey: 'label.shift_up', colStart: 11, colSpan: 4 },
    {
      action: ControlAction.RESET,
      labelKey: 'label.reset',
      colStart: 15,
      colSpan: 4,
      colorClass: 'text-red-500',
    },
  ],
  // Row 2: A(Left) S(Brk) D(Rgt) F(Eng)
  [
    {
      action: ControlAction.LEFT,
      labelKey: 'label.left',
      colStart: 5,
      colSpan: 4,
      colorClass: 'bg-slate-200 dark:bg-slate-600 border-b-blue-400',
      labelColorClass: 'text-blue-500',
    },
    {
      action: ControlAction.BRAKE,
      labelKey: 'label.brk',
      colStart: 9,
      colSpan: 4,
      colorClass: 'bg-slate-200 dark:bg-slate-600 border-b-red-400',
      labelColorClass: 'text-red-500',
    },
    {
      action: ControlAction.RIGHT,
      labelKey: 'label.right',
      colStart: 13,
      colSpan: 4,
      colorClass: 'bg-slate-200 dark:bg-slate-600 border-b-blue-400',
      labelColorClass: 'text-blue-500',
    },
    {
      action: ControlAction.START_ENGINE,
      labelKey: 'label.engine',
      colStart: 17,
      colSpan: 4,
      colorClass: 'text-green-600',
    },
  ],
  // Row 3: Shift(Clutch) Space(Handbrake)
  [
    { action: ControlAction.CLUTCH, labelKey: 'label.clutch', colStart: 1, colSpan: 9 },
    { action: ControlAction.HANDBRAKE, labelKey: 'label.handbrake', colStart: 10, colSpan: 14 },
  ],
];
