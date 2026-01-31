import React from 'react';

import { ControlAction, KeyMapping } from '../../../config/controls';

import { LabeledKey } from './LabeledKey';
import { KeyboardLayout } from './presetLayouts';

interface KeyboardPreviewProps {
  layout: KeyboardLayout;
  mapping: KeyMapping;
}

export const KeyboardPreview: React.FC<KeyboardPreviewProps> = ({ layout, mapping }) => {
  const getKey = (action: ControlAction) => mapping[action]?.[0] || '';

  return (
    <div
      className="grid gap-x-1.5 gap-y-2 select-none pl-2 py-2 scale-95"
      style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}
    >
      {layout.map((row, rowIndex) =>
        row.map((slot) => (
          <div
            key={slot.action}
            style={{
              gridColumnStart: slot.colStart,
              gridColumnEnd: `span ${slot.colSpan}`,
              gridRowStart: rowIndex + 1,
            }}
            className="flex justify-center"
          >
            <LabeledKey
              labelKey={slot.labelKey}
              keyLabel={getKey(slot.action)}
              colorClass={slot.colorClass}
              labelColorClass={slot.labelColorClass}
              widthClass="w-full"
              size={slot.colSpan > 6 ? 'md' : 'sm'}
            />
          </div>
        ))
      )}
    </div>
  );
};
