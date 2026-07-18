const fs = require('fs');
const firstNames = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý'];
const middleNames = ['Văn', 'Thị', 'Hữu', 'Thanh', 'Minh', 'Ngọc', 'Xuân', 'Thu', 'Hồng', 'Đức', 'Tấn', 'Thành', 'Hải', 'Quang'];
const lastNames = ['An', 'Bình', 'Châu', 'Dũng', 'Giang', 'Hà', 'Khang', 'Linh', 'Mai', 'Nam', 'Oanh', 'Phúc', 'Quân', 'Sơn', 'Tâm', 'Uyên', 'Vinh', 'Yến'];
const areas = ['HCM'];
const tiers = ['VIP', 'TIEM_NANG', 'KH_CU', ''];
const phones = ['090', '093', '089', '098', '097', '096', '086', '088', '091', '094'];

function randomChoice(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

let csv = 'Tên khách hàng,Mã KH,Hạng thành viên,Số điện thoại,Địa chỉ,Khu vực,Sale phụ trách\n';

for(let i=1; i<=50; i++) {
  const name = randomChoice(firstNames) + ' ' + randomChoice(middleNames) + ' ' + randomChoice(lastNames);
  const maKH = 'KH' + String(1000 + i).padStart(4, '0');
  const hang = randomChoice(tiers);
  const phone = randomChoice(phones) + Math.floor(1000000 + Math.random() * 9000000);
  const address = Math.floor(Math.random() * 500) + ' Đường số ' + Math.floor(1+Math.random()*20) + ', Phường ' + Math.floor(1+Math.random()*15);
  const area = randomChoice(areas);
  const sale = ''; // Chưa phân cho sale
  csv += `${name},${maKH},${hang},${phone},${address},${area},${sale}\n`;
}
fs.writeFileSync('50_khach_hang_mau.csv', csv);
console.log('Done');
