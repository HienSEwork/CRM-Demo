const fs = require('fs');
let code = fs.readFileSync('src/context/AppContext.jsx', 'utf8');

const missingBlock = `  const exportDevices = () => {
    const csv = toCSV(deviceCatalog, [
      { label: "Dòng máy", value: (d) => d.dongMay },
      { label: "Loại lõi", value: (d) => d.loaiLoi },
      { label: "Nhóm lõi", value: (d) => d.nhom || "" },
      { label: "Đơn giá (đ)", value: (d) => d.gia },
    ]);
    downloadCSV("loi_loc_theo_dong_may.csv", csv);
  };
  const importDevices = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);`;

code = code.replace(
  '    const validNhom = GENERIC_LOI_TYPES.map((g) => g.loaiLoi);',
  missingBlock + '\n    const validNhom = GENERIC_LOI_TYPES.map((g) => g.loaiLoi);'
);

fs.writeFileSync('src/context/AppContext.jsx', code);
console.log('Fixed exportDevices and importDevices');
