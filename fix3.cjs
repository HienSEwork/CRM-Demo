const fs = require('fs');
let code = fs.readFileSync('src/pages/CustomersPage.jsx', 'utf8');

code = code.replace(
  '<select value={c.saleId} onChange={(e) => reassignSale(c.id, e.target.value)}',
  '<select value={c.saleId || ""} onChange={(e) => reassignSale(c.id, e.target.value)}'
);

code = code.replace(
  '{salesList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}',
  '<option value="">Chưa phân công</option>\n                          {salesList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}'
);

code = code.replace(
  '<span className="text-sm text-gray-700">{salesList.find((s) => s.id === c.saleId)?.name}</span>',
  '<span className="text-sm text-gray-700">{salesList.find((s) => s.id === c.saleId)?.name || "Chưa phân công"}</span>'
);

fs.writeFileSync('src/pages/CustomersPage.jsx', code);
console.log('Fixed CustomersPage');
