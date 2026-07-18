import React from 'react';

export function Modal({ children, size = "sm" }) {
  const widths = { sm: "max-w-xl", lg: "max-w-4xl", xl: "max-w-6xl" };
  return (
    <div className="flex items-start justify-center bg-black/40 fixed inset-0 p-4 z-50 overflow-y-auto">
      <div className={`bg-white rounded-xl w-full ${widths[size]} p-5 border border-gray-200 my-8 max-h-[calc(100vh-4rem)] overflow-y-auto`}>
        {children}
      </div>
    </div>
  );
}
