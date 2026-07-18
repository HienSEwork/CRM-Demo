import React, { useRef } from 'react';
import { Download, Upload } from 'lucide-react';

export function ImportExportBar({ onExport, onImport, accept = ".csv" }) {
  const fileRef = useRef(null);
  return (
    <>
      <button onClick={onExport}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex items-center gap-1.5 hover:bg-gray-50">
        <Download size={15} /> Xuất file
      </button>
      <button onClick={() => fileRef.current?.click()}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex items-center gap-1.5 hover:bg-gray-50">
        <Upload size={15} /> Nhập file
      </button>
      <input ref={fileRef} type="file" accept={accept} className="hidden"
        onChange={(e) => {
          const file = e.target.files[0];
          if (file) onImport(file);
          e.target.value = "";
        }} />
    </>
  );
}
