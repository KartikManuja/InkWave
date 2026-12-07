import React from 'react';

/**
 * Calm, plain-text status overlay shown inside the story editor while a draft is being written.
 */
const DraftingStatus = ({ message = 'Just a second, writing your draft...' }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="absolute inset-0 z-10 flex items-center justify-center bg-white/80 backdrop-blur-[2px]"
    >
      <p className="text-sm font-normal text-slate-600">{message}</p>
    </div>
  );
};

export default DraftingStatus;
