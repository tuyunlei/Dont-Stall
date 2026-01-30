import React from 'react';

import { useLanguage } from '../../contexts/LanguageContext';

interface HintBubbleProps {
  messageKey: string;
}

export const HintBubble: React.FC<HintBubbleProps> = ({ messageKey }) => {
  const { t } = useLanguage();

  return (
    <div className="self-center mb-32 animate-fade-in-up pointer-events-auto">
      <div className="bg-blue-600/90 text-white px-6 py-3 rounded-full shadow-lg border border-blue-400/50 flex items-center gap-3 backdrop-blur-sm">
        <span className="text-xl">💡</span>
        <span className="font-bold text-sm">{t(messageKey)}</span>
      </div>
    </div>
  );
};
