import fs from 'fs';

const content = fs.readFileSync('src/App.jsx', 'utf8');
const lines = content.split('\n');

function getRange(str) {
  return lines.findIndex(l => l.includes(str));
}

const idxs = {
  device: 1805,
  dispatch: 1816,
  history: 1890,
  sale: 2016,
  tech: 2038,
  end: 2061
};

fs.mkdirSync('src/pages', { recursive: true });

function extractProps(jsxBlock) {
  const vars = new Set();
  const matches = jsxBlock.match(/[a-zA-Z_$][a-zA-Z0-9_$]*/g) || [];
  const reactHtmlTags = new Set(['className', 'div', 'p', 'span', 'h1', 'button', 'select', 'option', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'Fragment', 'React', 'key', 'value', 'onClick', 'onChange', 'size', 'return', 'const', 'let', 'var', 'if', 'else', 'map', 'filter', 'find', 'length', 'includes', 'trim', 'toLowerCase', 'Number', 'console', 'log', 'Math', 'Date', 'String', 'Array', 'Object', 'Boolean', 'true', 'false', 'null', 'undefined', 'placeholder', 'label', 'to', 'from', 'setFrom', 'setTo', 'accept', 'type', 'id', 'name', 'phone', 'address', 'area', 'saleId', 'tenMay', 'dongMay', 'ghiChu', 'ngayMua', 'customerId', 'machineId', 'trangThai', 'ngayHen', 'loaiLoiThay', 'anh', 'chiPhi', 'giamGia', 'ghiChu', 'title', 'subtitle', 'icon', 'people', 'countLabel', 'header', 'onAdd', 'onRename', 'onDelete', 'onExport', 'onImport', 'revenueMap', 'kpiFrom', 'kpiTo', 'setKpiFrom', 'setKpiTo', 'kpiFilterId', 'setKpiFilterId', 'onSelectPerson', 'idx', 'e', 'target', 'join', 'toLocaleString']);
  
  // Exclude some imported components from AppContext destructuring
  const importedComponents = new Set(['Trash2', 'DateRangeFilter', 'ImportExportBar', 'DISPATCH_STAGES', 'ClipboardList', 'DeviceManager', 'SimpleListManager', 'UserCog', 'Wrench', 'AlertTriangle', 'Users', 'Clock', 'CheckCircle2', 'Search', 'Pencil', 'TierBadge', 'Plus']);
  
  matches.forEach(m => {
    if (!reactHtmlTags.has(m) && !importedComponents.has(m)) {
      vars.add(m);
    }
  });
  return Array.from(vars).join(', ');
}

function writePage(name, startIdx, endIdx, extraImports = '') {
  let rawJsx = lines.slice(startIdx + 1, endIdx - 1).join('\n');
  
  // Clean up wrapper <> </>
  rawJsx = rawJsx.replace(/<>\s*/, '').replace(/\s*<\/>$/, '');

  const propsStr = extractProps(rawJsx);
  
  const template = `import React from 'react';
import { useApp } from '../context/AppContext';
${extraImports}

export function ${name}() {
  const { ${propsStr} } = useApp();

  return (
    <>
${rawJsx}
    </>
  );
}
`;
  fs.writeFileSync('src/pages/' + name + '.jsx', template, 'utf8');
}

// DevicePage
writePage('DevicePage', idxs.device, idxs.dispatch, "import { DeviceManager } from '../components/ui/DeviceManager';");

// DispatchPage
writePage('DispatchPage', idxs.dispatch, idxs.history, "import { Trash2 } from 'lucide-react';\nimport { DateRangeFilter } from '../components/ui/DateRangeFilter';");

// HistoryPage
writePage('HistoryPage', idxs.history, 1953, "import { ClipboardList } from 'lucide-react';\nimport { ImportExportBar } from '../components/ui/ImportExportBar';\nimport { DateRangeFilter } from '../components/ui/DateRangeFilter';");

// StaffPage (Sales + Tech)
const saleJsx = lines.slice(idxs.sale + 1, idxs.tech - 1).join('\n');
const techJsx = lines.slice(idxs.tech + 1, idxs.end - 1).join('\n');
const staffProps = extractProps(saleJsx + '\n' + techJsx);
const staffTemplate = `import React from 'react';
import { useApp } from '../context/AppContext';
import { UserCog, Wrench } from 'lucide-react';
import { SimpleListManager } from '../components/ui/SimpleListManager'; // Adjust path later if needed

export function StaffPage() {
  const { page, ${staffProps} } = useApp();

  return (
    <>
      {page === "sale" && (
${saleJsx}
      )}
      {page === "tech" && (
${techJsx}
      )}
    </>
  );
}
`;
fs.writeFileSync('src/pages/StaffPage.jsx', staffTemplate, 'utf8');

console.log("Pages generated successfully.");
