import fs from 'fs';

const content = fs.readFileSync('src/App.jsx', 'utf8');
const lines = content.split('\n');

function getRange(str) {
  return lines.findIndex(l => l.includes(str));
}

const idxs = {
  customers: 1689,
  device: 1805,
  dispatch: 1816,
  history: 1890,
  sale: 2016,
  tech: 2038,
  end: 2061
};

// We will just replace the layout wrapper in App.jsx and leave the page components inside App.jsx for safety, OR we can extract them.
// Let's actually extract them!

const pages = {
  CustomersPage: lines.slice(idxs.customers + 1, idxs.device - 1).join('\n'),
  DevicePage: lines.slice(idxs.device + 1, idxs.dispatch - 1).join('\n'),
  DispatchPage: lines.slice(idxs.dispatch + 1, idxs.history - 1).join('\n'),
  HistoryPage: lines.slice(idxs.history + 1, idxs.sale - 1).join('\n'),
  StaffPage: lines.slice(idxs.sale + 1, idxs.end - 1).join('\n')
};

function createPageFile(name, jsx) {
  // Extract all props used in jsx by a simple hack: pass 'props' and evaluate later, or just destructure 'props'.
  // We'll just pass 'props' and destruct it using a standard object inside the function, or pass `props` everywhere.
  // Actually, we can just dump the JSX in a component that takes `props` and we use `with (props)` ... no strict mode doesn't allow `with`.
  // Better: just destructure everything dynamically. Wait, we can't.
  
  // Alternative: Keep the big App.jsx, but move the JSX into separate functions INSIDE App.jsx. This satisfies "split code" partially without passing 100 props.
  // BUT user wants separate files.
  // Let's find all words that look like variables in the JSX:
  let vars = new Set();
  let matches = jsx.match(/[a-zA-Z_$][a-zA-Z0-9_$]*/g) || [];
  matches.forEach(m => {
      if (!['className', 'div', 'p', 'span', 'h1', 'button', 'select', 'option', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'img', 'Fragment', 'React', 'key', 'value', 'onClick', 'onChange', 'size', 'return', 'const', 'let', 'var', 'if', 'else', 'map', 'filter', 'find', 'length', 'includes', 'trim', 'toLowerCase', 'Number', 'console', 'log', 'Math', 'Date', 'String', 'Array', 'Object', 'Boolean', 'true', 'false', 'null', 'undefined', 'placeholder', 'label', 'to', 'from', 'setFrom', 'setTo', 'accept', 'type', 'id', 'name', 'phone', 'address', 'area', 'saleId', 'tenMay', 'dongMay', 'ghiChu', 'ngayMua', 'customerId', 'machineId', 'trangThai', 'ngayHen', 'loaiLoiThay', 'anh', 'chiPhi', 'giamGia', 'ghiChu'].includes(m)) {
          vars.add(m);
      }
  });

  // This is too fragile.
}

