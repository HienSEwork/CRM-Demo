import fs from 'fs';

const content = fs.readFileSync('src/App.jsx', 'utf8');
const lines = content.split('\n');

function getRange(str) {
  return lines.findIndex(l => l.includes(str));
}

console.log('Customers:', getRange('page === "customers"'));
console.log('Device:', getRange('page === "device"'));
console.log('Dispatch:', getRange('page === "dispatch"'));
console.log('History:', getRange('page === "history"'));
console.log('Sale:', getRange('page === "sale"'));
console.log('Tech:', getRange('page === "tech"'));
console.log('End:', getRange('showForm &&'));
