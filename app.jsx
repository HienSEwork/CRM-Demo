const { useState, useMemo, useRef } = React;
const {
  Plus, Search, Trash2, Pencil, X, Users, AlertTriangle, Clock, CheckCircle2,
  LayoutDashboard, ClipboardList, History, UserCog, BarChart3, ShieldCheck, Camera, Wrench, Check, Package,
  Download, Upload, Settings, Receipt
} = LucideReact;

const CYCLES = [3, 6, 9, 12, 16];
const AREAS = ["Bình Dương", "HCM", "Đồng Nai"];
const SALES_SEED = [
  { id: "s1", name: "Sale Minh", phone: "0901234501", address: "" },
  { id: "s2", name: "Sale Thảo", phone: "0901234502", address: "" },
  { id: "s3", name: "Sale Huy", phone: "0901234503", address: "" },
];
const KY_THUAT_SEED = [
  { id: "k1", name: "KTV Tuấn", phone: "0907654501", address: "" },
  { id: "k2", name: "KTV Hòa", phone: "0907654502", address: "" },
];

// Bộ 3 loại lõi mặc định dùng để TÍNH HẠN / TRẠNG THÁI QUÁ HẠN cho MỌI máy lọc,
// không phân biệt dòng máy. Đây là mô hình đơn giản hoá theo yêu cầu vận hành:
// mỗi máy luôn được theo dõi 3 loại lõi này với chu kỳ cố định.
const GENERIC_LOI_TYPES = [
  { loaiLoi: "Lõi 123 (bộ)", chuKy: 6 },
  { loaiLoi: "Lõi chức năng (bộ)", chuKy: 12 },
  { loaiLoi: "Lõi RO (cái)", chuKy: 16 },
];

// Bảng giá lõi lọc theo từng dòng máy (hãng) — nhập từ file "LÕI LỌC.xlsx".
// Bảng này CHỈ dùng ở phần Điều phối kỹ thuật để kỹ thuật viên tra và chọn lõi cụ thể
// đã sử dụng khi chăm sóc khách hàng (phục vụ tính chi phí), KHÔNG dùng để tính hạn thay lõi.
// Giá tính bằng đồng (đã nhân 1000 từ đơn giá gốc trong bảng giá gốc, đơn vị nghìn đồng).
// Mỗi lõi được gán "nhom" (nhóm) tương ứng với 1 trong 3 loại lõi mặc định ở trên
// (Lõi 123 / Lõi chức năng / Lõi RO). Nhóm này dùng để: khi đến hạn thay 1 loại lõi mặc định,
// kỹ thuật viên chỉ được chọn lõi cụ thể thuộc đúng nhóm đó (trong danh mục của dòng máy),
// tránh chọn nhầm lõi khác nhóm.
const DEVICE_CATALOG_SEED = [
  { id: "dv1", dongMay: "Kangaroo", loaiLoi: "Bộ 123 thô", gia: 360000, nhom: "Lõi 123 (bộ)" },
  { id: "dv2", dongMay: "Kangaroo", loaiLoi: "PP5 (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv3", dongMay: "Kangaroo", loaiLoi: "OCB (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv4", dongMay: "Kangaroo", loaiLoi: "PP1 (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv5", dongMay: "Kangaroo", loaiLoi: "Bộ 123 đúc", gia: 630000, nhom: "Lõi 123 (bộ)" },
  { id: "dv6", dongMay: "Kangaroo", loaiLoi: "PP5 (đúc)", gia: 210000, nhom: "Lõi 123 (bộ)" },
  { id: "dv7", dongMay: "Kangaroo", loaiLoi: "OCB (đúc)", gia: 210000, nhom: "Lõi 123 (bộ)" },
  { id: "dv8", dongMay: "Kangaroo", loaiLoi: "PP1 (đúc)", gia: 210000, nhom: "Lõi 123 (bộ)" },
  { id: "dv9", dongMay: "Kangaroo", loaiLoi: "Bộ 5 lõi CN màu", gia: 1500000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv10", dongMay: "Kangaroo", loaiLoi: "Bộ 6 lõi CN màu", gia: 1750000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv11", dongMay: "Kangaroo", loaiLoi: "Bộ 6 lõi CN trắng", gia: 1900000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv12", dongMay: "Kangaroo", loaiLoi: "FIR+", gia: 320000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv13", dongMay: "Kangaroo", loaiLoi: "HYPH+", gia: 320000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv14", dongMay: "Kangaroo", loaiLoi: "ORP", gia: 320000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv15", dongMay: "Kangaroo", loaiLoi: "5in", gia: 320000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv16", dongMay: "Kangaroo", loaiLoi: "Nano", gia: 320000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv17", dongMay: "Kangaroo", loaiLoi: "Mineral", gia: 320000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv18", dongMay: "Kangaroo", loaiLoi: "RO", gia: 750000, nhom: "Lõi RO (cái)" },
  { id: "dv19", dongMay: "Kangaroo xoắn", loaiLoi: "Bộ 123", gia: 1200000, nhom: "Lõi 123 (bộ)" },
  { id: "dv20", dongMay: "Kangaroo xoắn", loaiLoi: "PP5", gia: 400000, nhom: "Lõi 123 (bộ)" },
  { id: "dv21", dongMay: "Kangaroo xoắn", loaiLoi: "OCB", gia: 400000, nhom: "Lõi 123 (bộ)" },
  { id: "dv22", dongMay: "Kangaroo xoắn", loaiLoi: "PP1", gia: 400000, nhom: "Lõi 123 (bộ)" },
  { id: "dv23", dongMay: "Kangaroo xoắn", loaiLoi: "Chức năng nhỏ", gia: 1200000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv24", dongMay: "Kangaroo xoắn", loaiLoi: "Chức năng lớn", gia: 1600000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv25", dongMay: "Kangaroo KG47", loaiLoi: "Bộ 4 lõi thường", gia: 1200000, nhom: "Lõi 123 (bộ)" },
  { id: "dv26", dongMay: "Kangaroo KG47", loaiLoi: "Bộ 4 lõi hãng", gia: 1600000, nhom: "Lõi 123 (bộ)" },
  { id: "dv27", dongMay: "CNC", loaiLoi: "Bộ 4 lõi", gia: 1200000, nhom: "Lõi 123 (bộ)" },
  { id: "dv28", dongMay: "Kangaroo KG50", loaiLoi: "Bộ 4 lõi Hàn", gia: 1600000, nhom: "Lõi 123 (bộ)" },
  { id: "dv29", dongMay: "Karofi", loaiLoi: "Bộ 123 thô", gia: 360000, nhom: "Lõi 123 (bộ)" },
  { id: "dv30", dongMay: "Karofi", loaiLoi: "PP5 (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv31", dongMay: "Karofi", loaiLoi: "OCB (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv32", dongMay: "Karofi", loaiLoi: "PP1 (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv33", dongMay: "Karofi", loaiLoi: "OCB (đúc)", gia: 210000, nhom: "Lõi 123 (bộ)" },
  { id: "dv34", dongMay: "Karofi", loaiLoi: "Bộ 123 Prov", gia: 510000, nhom: "Lõi 123 (bộ)" },
  { id: "dv35", dongMay: "Karofi", loaiLoi: "Smax V1", gia: 170000, nhom: "Lõi 123 (bộ)" },
  { id: "dv36", dongMay: "Karofi", loaiLoi: "Smax V2", gia: 170000, nhom: "Lõi 123 (bộ)" },
  { id: "dv37", dongMay: "Karofi", loaiLoi: "Smax V3", gia: 170000, nhom: "Lõi 123 (bộ)" },
  { id: "dv38", dongMay: "Karofi", loaiLoi: "CN khối Smax 6.0", gia: 1600000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv39", dongMay: "Karofi", loaiLoi: "CN khối Smax 6.2", gia: 1600000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv40", dongMay: "Karofi", loaiLoi: "RO Hàn", gia: 850000, nhom: "Lõi RO (cái)" },
  { id: "dv41", dongMay: "Karofi", loaiLoi: "RO Mỹ", gia: 950000, nhom: "Lõi RO (cái)" },
  { id: "dv42", dongMay: "Karofi", loaiLoi: "Mineral plus", gia: 350000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv43", dongMay: "Karofi", loaiLoi: "Nano silver", gia: 350000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv44", dongMay: "Mutosi", loaiLoi: "Bộ 123 thô", gia: 360000, nhom: "Lõi 123 (bộ)" },
  { id: "dv45", dongMay: "Mutosi", loaiLoi: "PP5 (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv46", dongMay: "Mutosi", loaiLoi: "OCB (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv47", dongMay: "Mutosi", loaiLoi: "PP1 (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv48", dongMay: "Mutosi", loaiLoi: "Bộ 123 đúc", gia: 510000, nhom: "Lõi 123 (bộ)" },
  { id: "dv49", dongMay: "Mutosi", loaiLoi: "PP5 (đúc)", gia: 170000, nhom: "Lõi 123 (bộ)" },
  { id: "dv50", dongMay: "Mutosi", loaiLoi: "OCB (đúc)", gia: 170000, nhom: "Lõi 123 (bộ)" },
  { id: "dv51", dongMay: "Mutosi", loaiLoi: "PP1 (đúc)", gia: 170000, nhom: "Lõi 123 (bộ)" },
  { id: "dv52", dongMay: "Mutosi", loaiLoi: "Bộ 6 lõi chức năng", gia: 1750000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv53", dongMay: "Mutosi", loaiLoi: "T33", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv54", dongMay: "Mutosi", loaiLoi: "Infared", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv55", dongMay: "Mutosi", loaiLoi: "Mineral", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv56", dongMay: "Mutosi", loaiLoi: "Bio", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv57", dongMay: "Mutosi", loaiLoi: "Alkeline hydrogen", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv58", dongMay: "Mutosi", loaiLoi: "Nano", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv59", dongMay: "Mutosi", loaiLoi: "RO", gia: 750000, nhom: "Lõi RO (cái)" },
  { id: "dv60", dongMay: "Sunhouse", loaiLoi: "Bộ 123 thô", gia: 360000, nhom: "Lõi 123 (bộ)" },
  { id: "dv61", dongMay: "Sunhouse", loaiLoi: "PP5 (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv62", dongMay: "Sunhouse", loaiLoi: "OCB (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv63", dongMay: "Sunhouse", loaiLoi: "PP1 (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv64", dongMay: "Sunhouse", loaiLoi: "Bộ 123 đúc", gia: 510000, nhom: "Lõi 123 (bộ)" },
  { id: "dv65", dongMay: "Sunhouse", loaiLoi: "PP5 (đúc)", gia: 170000, nhom: "Lõi 123 (bộ)" },
  { id: "dv66", dongMay: "Sunhouse", loaiLoi: "OCB (đúc)", gia: 170000, nhom: "Lõi 123 (bộ)" },
  { id: "dv67", dongMay: "Sunhouse", loaiLoi: "PP1 (đúc)", gia: 170000, nhom: "Lõi 123 (bộ)" },
  { id: "dv68", dongMay: "Sunhouse", loaiLoi: "Bộ 6 lõi chức năng", gia: 1800000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv69", dongMay: "Sunhouse", loaiLoi: "T33", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv70", dongMay: "Sunhouse", loaiLoi: "Infared", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv71", dongMay: "Sunhouse", loaiLoi: "Mineral", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv72", dongMay: "Sunhouse", loaiLoi: "Bio", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv73", dongMay: "Sunhouse", loaiLoi: "Alkeline hydrogen", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv74", dongMay: "Sunhouse", loaiLoi: "Nano", gia: 300000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv75", dongMay: "Sunhouse", loaiLoi: "RO", gia: 750000, nhom: "Lõi RO (cái)" },
  { id: "dv76", dongMay: "Korihome", loaiLoi: "Lõi 1 - Sedemen", gia: 230000, nhom: "Lõi 123 (bộ)" },
  { id: "dv77", dongMay: "Korihome", loaiLoi: "Lõi 2 - Pre Carbon", gia: 260000, nhom: "Lõi 123 (bộ)" },
  { id: "dv78", dongMay: "Korihome", loaiLoi: "Lõi 4 - Post Carbon", gia: 320000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv79", dongMay: "Korihome", loaiLoi: "Lõi 5 - Hydrogen Akaline", gia: 450000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv80", dongMay: "Korihome", loaiLoi: "Lõi 6 - Mineral", gia: 750000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv81", dongMay: "Korihome", loaiLoi: "Lõi 7 - Nano Silver", gia: 550000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv82", dongMay: "Korihome", loaiLoi: "Lõi 8 - Infarer hồng ngoại", gia: 750000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv83", dongMay: "AOSmith", loaiLoi: "Lõi 1", gia: 450000, nhom: "Lõi 123 (bộ)" },
  { id: "dv84", dongMay: "AOSmith", loaiLoi: "Lõi 2", gia: 550000, nhom: "Lõi 123 (bộ)" },
  { id: "dv85", dongMay: "AOSmith", loaiLoi: "Lõi 3", gia: 650000, nhom: "Lõi RO (cái)" },
  { id: "dv86", dongMay: "AOSmith", loaiLoi: "Lõi 4", gia: 700000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv87", dongMay: "Sanaky", loaiLoi: "Bộ 123 thô", gia: 360000, nhom: "Lõi 123 (bộ)" },
  { id: "dv88", dongMay: "Sanaky", loaiLoi: "PP5 (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv89", dongMay: "Sanaky", loaiLoi: "OCB (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv90", dongMay: "Sanaky", loaiLoi: "PP1 (thô)", gia: 120000, nhom: "Lõi 123 (bộ)" },
  { id: "dv91", dongMay: "Sanaky", loaiLoi: "PP1 (đúc)", gia: 170000, nhom: "Lõi 123 (bộ)" },
  { id: "dv92", dongMay: "Sanaky", loaiLoi: "Bộ 6 lõi chức năng", gia: 1740000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv93", dongMay: "Sanaky", loaiLoi: "T33", gia: 290000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv94", dongMay: "Sanaky", loaiLoi: "Infared", gia: 290000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv95", dongMay: "Sanaky", loaiLoi: "Mineral", gia: 290000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv96", dongMay: "Sanaky", loaiLoi: "Bio", gia: 290000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv97", dongMay: "Sanaky", loaiLoi: "Alkeline hydrogen", gia: 290000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv98", dongMay: "Sanaky", loaiLoi: "Nano", gia: 290000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv99", dongMay: "Sanaky", loaiLoi: "RO", gia: 290000, nhom: "Lõi RO (cái)" },
  { id: "dv100", dongMay: "Toshiba", loaiLoi: "Bộ 123", gia: 1200000, nhom: "Lõi 123 (bộ)" },
  { id: "dv101", dongMay: "Toshiba", loaiLoi: "Lõi số 1", gia: 400000, nhom: "Lõi 123 (bộ)" },
  { id: "dv102", dongMay: "Toshiba", loaiLoi: "Lõi số 2", gia: 400000, nhom: "Lõi 123 (bộ)" },
  { id: "dv103", dongMay: "Toshiba", loaiLoi: "Lõi số 3", gia: 400000, nhom: "Lõi 123 (bộ)" },
  { id: "dv104", dongMay: "Toshiba", loaiLoi: "Bộ 7 lõi chức năng", gia: 2450000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv105", dongMay: "Toshiba", loaiLoi: "Bộ 4 lõi chức năng", gia: 1400000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv106", dongMay: "Toshiba", loaiLoi: "Maifan", gia: 350000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv107", dongMay: "Toshiba", loaiLoi: "Tourmaline", gia: 350000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv108", dongMay: "Toshiba", loaiLoi: "Alkaline", gia: 350000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv109", dongMay: "Toshiba", loaiLoi: "Active Carbon", gia: 350000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv110", dongMay: "Toshiba", loaiLoi: "ORP Hydrogen Plus", gia: 350000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv111", dongMay: "Toshiba", loaiLoi: "Lõi 3 in 1", gia: 350000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv112", dongMay: "Toshiba", loaiLoi: "Nano Silver", gia: 350000, nhom: "Lõi chức năng (bộ)" },
  { id: "dv113", dongMay: "Toshiba", loaiLoi: "RO", gia: 1600000, nhom: "Lõi RO (cái)" },
];

// Danh mục Máy lọc — nhập từ file "BD T5-8.2025" (danh sách máy khách đã mua, cột MẶT HÀNG).
// dongMay liên kết tới bảng giá lõi lọc theo dòng máy (DEVICE_CATALOG_SEED) để kỹ thuật viên
// tra lõi cụ thể phù hợp khi chăm sóc — không ảnh hưởng đến việc tính hạn thay lõi.
// Máy nào chưa xác định được dòng máy tương ứng thì để dongMay rỗng — cần bổ sung sau.
const MACHINE_CATALOG_SEED = [
  { id: "mc1", tenMay: "Máy lọc nước RO UltraPURE Sunhouse 11 lõi SHA76636KL", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc2", tenMay: "Máy lọc nước RO UltraPURE Sunhouse 11 lõi SHA8820KL", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc3", tenMay: "Máy Lọc Nước Nóng Lạnh Kangaroo KG10A14", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc4", tenMay: "Máy Lọc Nước Nóng Lạnh Kangaroo KGRP13A201E3", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc5", tenMay: "Máy Lọc Nước RO Có Chức Năng Làm Nóng Lạnh Toshiba TWP-W2396SVN(M)", dongMay: "Toshiba", ghiChu: "" },
  { id: "mc6", tenMay: "Máy Lọc Nước RO Có Chức Năng Làm Nóng Lạnh Toshiba TWP-W2398SVN(M)", dongMay: "Toshiba", ghiChu: "" },
  { id: "mc7", tenMay: "Máy Lọc Nước RO Có Chức Năng Làm Nóng Lạnh Toshiba TWP-W2399SVN(M)", dongMay: "Toshiba", ghiChu: "" },
  { id: "mc8", tenMay: "Máy Lọc Nước RO Toshiba TWP-N2396SVN(W)", dongMay: "Toshiba", ghiChu: "" },
  { id: "mc9", tenMay: "Máy Lọc Nước Sanaky VH 102HP", dongMay: "Sanaky", ghiChu: "" },
  { id: "mc10", tenMay: "Máy Lọc nước RO Kangaroo KG100EHC", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc11", tenMay: "Máy lọc nước 10 lõi Mutosi MP-S1001", dongMay: "Mutosi", ghiChu: "" },
  { id: "mc12", tenMay: "Máy lọc nước A.O.Smith A1", dongMay: "AOSmith", ghiChu: "" },
  { id: "mc13", tenMay: "Máy lọc nước A.O.Smith A2", dongMay: "AOSmith", ghiChu: "" },
  { id: "mc14", tenMay: "Máy lọc nước BCN Karofi KT-KB50", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc15", tenMay: "Máy lọc nước Daikiosan DN068", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc16", tenMay: "Máy lọc nước Hydro-ion kiềm nóng lạnh Karofi KAE-S85", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc17", tenMay: "Máy lọc nước Ion Kiềm Hydrogen 10 lõi Mutosi MP-S1001H", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc18", tenMay: "Máy lọc nước Ion Kiềm Hydrogen Nóng Lạnh Nguội 10 lõi Mutosi MP-S1021H", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc19", tenMay: "Máy lọc nước KAROFI KAQ-UC05", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc20", tenMay: "Máy lọc nước Kangaroo Hydrogen nóng lạnh Block KG100HI", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc21", tenMay: "Máy lọc nước Mutosi 10 lõi MP-210CP", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc22", tenMay: "Máy lọc nước RO 2 vòi Kangaroo KG11A18", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc23", tenMay: "Máy lọc nước RO Daikiosan DN107", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc24", tenMay: "Máy lọc nước RO Hydrogen Kangaroo 2 vòi KG100MVT", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc25", tenMay: "Máy lọc nước RO Hydrogen Kangaroo KGHP66", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc26", tenMay: "Máy lọc nước RO Kangaroo KG100CP", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc27", tenMay: "Máy lọc nước RO Karofi KAQ-C06", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc28", tenMay: "Máy lọc nước RO Panasonic TK-CA811K-VN", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc29", tenMay: "Máy lọc nước RO Panasonic TK-CA813F-VN", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc30", tenMay: "Máy lọc nước RO Philips ADD8922/74", dongMay: "Sanaky", ghiChu: "" },
  { id: "mc31", tenMay: "Máy lọc nước RO không vỏ Sunhouse 10 lõi SHA88117KV", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc32", tenMay: "Máy lọc nước Sanaky VH 4102VD", dongMay: "Sanaky", ghiChu: "" },
  { id: "mc33", tenMay: "Máy lọc nước nóng lạnh KAROFI KAD-D61", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc34", tenMay: "Máy lọc nước nóng lạnh Karofi KAD -C55", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc35", tenMay: "Máy lọc nước nóng lạnh Karofi KAD-M28", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc36", tenMay: "Máy lọc nước nóng lạnh Karofi KAD-M29", dongMay: "Karofi", ghiChu: "" },
  { id: "mc37", tenMay: "Máy lọc nước nóng lạnh Karofi KAD-N69", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc38", tenMay: "Máy lọc nước nóng lạnh nguội 10 lõi Mutosi MP-360D", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc39", tenMay: "Máy lọc nước nóng lạnh nguội 10 lõi Mutosi MP-S1012", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc40", tenMay: "Máy lọc nước điện giải ion kiềm Hydrogen nóng lạnh nguội Mutosi MP-P68K", dongMay: "", ghiChu: "Chưa xác định danh mục lõi — cần bổ sung" },
  { id: "mc41", tenMay: "Máy lọc và làm nóng lạnh nước Korihome WPK-903", dongMay: "Korihome", ghiChu: "" },
];

// Danh mục linh phụ kiện — không theo chu kỳ bảo trì, chỉ tra giá khi thay/sửa
const PARTS_CATALOG_SEED = [
  { id: "pk1", ten: "Bơm", gia: 850000 },
  { id: "pk2", ten: "Bình áp", gia: 750000 },
  { id: "pk3", ten: "Nguồn", gia: 450000 },
  { id: "pk4", ten: "Van từ", gia: 350000 },
  { id: "pk5", ten: "Cao áp", gia: 350000 },
  { id: "pk6", ten: "Thấp áp", gia: 350000 },
  { id: "pk7", ten: "Flow", gia: 250000 },
  { id: "pk8", ten: "Cốc", gia: 350000 },
  { id: "pk9", ten: "Vòi thường", gia: 250000 },
  { id: "pk10", ten: "Sò và quạt", gia: 700000 },
  { id: "pk11", ten: "Bo", gia: 750000 },
  { id: "pk12", ten: "Khóa nóng lạnh", gia: 350000 },
  { id: "pk13", ten: "Khóa KG47 (1 cặp)", gia: 500000 },
  { id: "pk14", ten: "Đèn UV", gia: 550000 },
  { id: "pk15", ten: "Phao Korihome", gia: 450000 },
  { id: "pk16", ten: "Điện trở", gia: 250000 },
  { id: "pk17", ten: "Van khóa bình áp", gia: 150000 },
  { id: "pk18", ten: "Van cây nước", gia: 250000 },
  { id: "pk19", ten: "Dây cấp nước (m)", gia: 15000 },
];

const todayISO = () => new Date().toISOString().slice(0, 10);
function addMonths(dateStr, months) {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}
function daysBetween(a, b) {
  return Math.round((new Date(a) - new Date(b)) / 86400000);
}
function loiStatus(loi) {
  const due = addMonths(loi.ngayThay, loi.chuKy);
  const daysLeft = daysBetween(due, todayISO());
  let status = "safe";
  if (daysLeft < 0) status = "overdue";
  else if (daysLeft <= 7) status = "due";
  return { due, daysLeft, status };
}
// entries: mảng các object đã có sẵn {status, daysLeft, due,...} (xem effectiveLoiForCustomer)
function customerWorstStatus(entries) {
  if (!entries || entries.length === 0) return { status: "safe", due: null, daysLeft: Infinity };
  const rank = { overdue: 2, due: 1, safe: 0 };
  // Sort descending by rank, then ascending by daysLeft (most urgent first)
  const sorted = [...entries].sort((a, b) => {
    const rd = rank[b.status] - rank[a.status];
    if (rd !== 0) return rd;
    return (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity);
  });
  return sorted[0];
}

// Suy ra 3 mốc hạn thay lõi mặc định (Lõi 123 / Lõi chức năng / Lõi RO) cho MỘT máy,
// không phụ thuộc dòng máy hay danh mục giá lõi. Ngày thay gần nhất của mỗi loại
// = lần gần nhất kỹ thuật viên ghi nhận đã thay loại lõi đó trong lịch sử (machine.history),
// nếu chưa từng thay thì lấy ngày mua máy làm mốc — nghĩa là NGAY LẦN ĐẦU TIÊN, hệ thống đã
// tự tính đúng hạn của cả 3 loại lõi dựa trên ngày mua máy, không cần khai báo tay.
function effectiveLoiForMachine(machine) {
  return GENERIC_LOI_TYPES.map((e) => {
    const relevantHistory = (machine.history || []).filter((h) => (h.loaiLoiThay || []).includes(e.loaiLoi));
    const ngayThayGanNhat = relevantHistory.length > 0
      ? relevantHistory.reduce((max, h) => (h.ngay > max ? h.ngay : max), relevantHistory[0].ngay)
      : machine.ngayMua;
    const s = loiStatus({ ngayThay: ngayThayGanNhat, chuKy: e.chuKy });
    return {
      key: `${machine.id}__${e.loaiLoi}`, machineId: machine.id, tenMay: machine.tenMay,
      loaiLoi: e.loaiLoi, chuKy: e.chuKy, ngayThayGanNhat, ...s,
    };
  });
}
function effectiveLoiForCustomer(customer) {
  return (customer.may || []).flatMap((m) => effectiveLoiForMachine(m));
}

const STATUS_META = {
  overdue: { label: "Quá hạn", bg: "bg-red-100", text: "text-red-800" },
  due: { label: "Đến hạn", bg: "bg-amber-100", text: "text-amber-800" },
  safe: { label: "An toàn", bg: "bg-green-100", text: "text-green-800" },
};

// Hạng thành viên khách hàng — nhập theo dữ liệu chốt đơn thực tế (tên KH kèm mã KH-(HẠNG))
const TIERS = ["DIAMOND", "GOLD", "REDSTAR"];
const TIER_META = {
  DIAMOND: { label: "Diamond", bg: "bg-sky-100", text: "text-sky-800" },
  GOLD: { label: "Gold", bg: "bg-yellow-100", text: "text-yellow-800" },
  REDSTAR: { label: "Redstar", bg: "bg-rose-100", text: "text-rose-800" },
};
function TierBadge({ hang }) {
  if (!hang || !TIER_META[hang]) return null;
  const meta = TIER_META[hang];
  return <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${meta.bg} ${meta.text}`}>{meta.label}</span>;
}

const DISPATCH_STAGES = [
  { key: "cho_chot_lich", label: "Sale đã chốt lịch" },
  { key: "da_chuyen_ky_thuat", label: "Đã chuyển kỹ thuật" },
  { key: "dang_thuc_hien", label: "Đang thực hiện" },
  { key: "hoan_thanh", label: "Hoàn thành" },
];

let idCounter = 1000;
const nextId = (p) => `${p}${idCounter++}`;

// Tạo một máy khách hàng đã mua, tra theo tên máy trong MACHINE_CATALOG_SEED để lấy dongMay (liên kết bảng giá lõi).
function mayFromCatalog(tenMay, ngayMua) {
  const mc = MACHINE_CATALOG_SEED.find((x) => x.tenMay === tenMay);
  return { id: nextId("my"), tenMay, dongMay: mc?.dongMay || "", ngayMua, history: [] };
}

function seedData() {
  const ngayMuaThang5 = "2025-05-01"; // THÁNG 5/2025 trong file nguồn — lấy ngày 01 làm mốc

  const customers = [
    // C THẢO - 1094418028-(GOLD)
    {
      id: "c1", name: "C Thảo", maKH: "1094418028", hang: "GOLD",
      phone: "0961167900",
      address: "CĂN B2 07 CC THANH BÌNH, NGUYỄN DU, PHƯỜNG BÌNH HÒA, THÀNH PHỐ THUẬN AN, TỈNH BÌNH DƯƠNG",
      area: "Bình Dương", saleId: "s1",
      may: [mayFromCatalog("Máy lọc nước RO Panasonic TK-CA811K-VN", ngayMuaThang5)],
    },
    // ANH TUẤN - 1094431905-(REDSTAR)
    {
      id: "c2", name: "Anh Tuấn", maKH: "1094431905", hang: "REDSTAR",
      phone: "0784250291",
      address: "THUẬN GIAO 07, PHƯỜNG THUẬN GIAO, THÀNH PHỐ THUẬN AN, TỈNH BÌNH DƯƠNG",
      area: "Bình Dương", saleId: "s2",
      may: [mayFromCatalog("Máy lọc nước RO Panasonic TK-CA811K-VN", ngayMuaThang5)],
    },
    // C PHỤNG - 1094021891-(REDSTAR)
    {
      id: "c3", name: "C Phụng", maKH: "1094021891", hang: "REDSTAR",
      phone: "0362717303",
      address: "AN SƠN 05, PHƯỜNG LÁI THIÊU, THÀNH PHỐ THUẬN AN, TỈNH BÌNH DƯƠNG",
      area: "Bình Dương", saleId: "s3",
      may: [mayFromCatalog("Máy lọc nước RO Panasonic TK-CA813F-VN", ngayMuaThang5)],
    },
    // TRẦN THỊ THANH THƠM - 2098041334-(REDSTAR)
    {
      id: "c4", name: "Trần Thị Thanh Thơm", maKH: "2098041334", hang: "REDSTAR",
      phone: "0908881937",
      address: "C3021 CC EHOME 4, PHƯỜNG VĨNH PHÚ, THÀNH PHỐ THUẬN AN, TỈNH BÌNH DƯƠNG",
      area: "Bình Dương", saleId: "s1",
      may: [mayFromCatalog("Máy Lọc Nước RO Toshiba TWP-N2396SVN(W)", ngayMuaThang5)],
    },
    // ANH KHÁNH - 2012176715-(REDSTAR)
    {
      id: "c5", name: "Anh Khánh", maKH: "2012176715", hang: "REDSTAR",
      phone: "0342498581",
      address: "LÁI THIÊU 27, PHƯỜNG LÁI THIÊU, THÀNH PHỐ THUẬN AN, TỈNH BÌNH DƯƠNG",
      area: "Bình Dương", saleId: "s2",
      may: [mayFromCatalog("Máy lọc nước Sanaky VH 4102VD", ngayMuaThang5)],
    },
    // CHỊ MINH - 1092039508-(REDSTAR) và A MINH - 1092039508-(GOLD): cùng SĐT/mã KH, 2 máy Korihome WPK-903
    {
      id: "c6", name: "Chị Minh", maKH: "1092039508", hang: "REDSTAR",
      phone: "0967013623",
      address: "382D BÌNH NHÂM 88, PHƯỜNG BÌNH NHÂM, THÀNH PHỐ THUẬN AN, TỈNH BÌNH DƯƠNG",
      area: "Bình Dương", saleId: "s3",
      may: [
        mayFromCatalog("Máy lọc và làm nóng lạnh nước Korihome WPK-903", ngayMuaThang5), // máy 1
        mayFromCatalog("Máy lọc và làm nóng lạnh nước Korihome WPK-903", ngayMuaThang5), // máy 2 (A Minh - GOLD, cùng mã KH)
      ],
    },
    // CHỊ HẰNG - 2014042625-(DIAMOND)
    {
      id: "c7", name: "Chị Hằng", maKH: "2014042625", hang: "DIAMOND",
      phone: "0906895177",
      address: "ĐƯỜNG THUẬN AN HOÀ, KDC LÊ PHONG THUẬN GIAO, PHƯỜNG THUẬN GIAO, THÀNH PHỐ THUẬN AN, TỈNH BÌNH DƯƠNG",
      area: "Bình Dương", saleId: "s1",
      may: [mayFromCatalog("Máy lọc nước nóng lạnh Karofi KAD-M29", ngayMuaThang5)],
    },
    // DUONG NGOC TRAN (không có mã KH / hạng trong file)
    {
      id: "c8", name: "Duong Ngoc Tran", maKH: "", hang: "",
      phone: "0946173745",
      address: "KP1B, PHƯỜNG AN PHÚ, THÀNH PHỐ THUẬN AN, TỈNH BÌNH DƯƠNG",
      area: "Bình Dương", saleId: "s2",
      may: [mayFromCatalog("Máy lọc nước 10 lõi Mutosi MP-S1001", ngayMuaThang5)],
    },
    // LÊ ANH ĐỨC — xuất hiện 2 dòng giống hệt nhau trong file nguồn, gộp thành 1 khách hàng, 1 máy
    {
      id: "c9", name: "Lê Anh Đức", maKH: "", hang: "",
      phone: "0966903832",
      address: "Nhà ở xã hội BECAMEX Định Hòa (Block A 2 1), Đường D1, Khu phố 8, Phường Định Hòa, Thành phố Thủ Dầu Một, Tỉnh Bình Dương",
      area: "Bình Dương", saleId: "s3",
      may: [mayFromCatalog("Máy lọc nước 10 lõi Mutosi MP-S1001", ngayMuaThang5)],
    },
  ];
  const dispatchOrders = [];
  return { customers, dispatchOrders };
}

// ---------- CSV import / export helpers ----------
function csvEscape(v) {
  return `"${String(v ?? "").replace(/"/g, '""')}"`;
}
function toCSV(rows, columns) {
  const header = columns.map((c) => csvEscape(c.label)).join(",");
  const body = rows.map((r) => columns.map((c) => csvEscape(c.value(r))).join(","));
  return [header, ...body].join("\r\n");
}
function downloadCSV(filename, csv) {
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
function parseCSV(text) {
  const rows = [];
  let i = 0, field = "", row = [], inQuotes = false;
  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i++; continue;
      }
      field += c; i++; continue;
    } else {
      if (c === '"') { inQuotes = true; i++; continue; }
      if (c === ",") { row.push(field); field = ""; i++; continue; }
      if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = ""; i++; continue;
      }
      field += c; i++; continue;
    }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.length > 1 || (r[0] !== undefined && r[0] !== ""));
}
function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file, "utf-8");
  });
}

function ImportExportBar({ onExport, onImport, accept = ".csv" }) {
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
// ---------- end CSV helpers ----------

function Modal({ children, size = "sm" }) {
  const widths = { sm: "max-w-xl", lg: "max-w-4xl", xl: "max-w-6xl" };
  return (
    <div className="flex items-start justify-center bg-black/40 fixed inset-0 p-4 z-50 overflow-y-auto">
      <div className={`bg-white rounded-xl w-full ${widths[size]} p-5 border border-gray-200 my-8 max-h-[calc(100vh-4rem)] overflow-y-auto`}>
        {children}
      </div>
    </div>
  );
}

function CustomerForm({ initial, onSave, onClose, salesList, machineCatalog }) {
  const [form, setForm] = useState(initial || { name: "", maKH: "", hang: "", phone: "", address: "", area: AREAS[0], saleId: salesList[0].id });
  const [pendingMay, setPendingMay] = useState([]);
  const [pickMachineId, setPickMachineId] = useState(machineCatalog[0]?.id || "");

  const addPendingMay = () => {
    const mc = machineCatalog.find((x) => x.id === pickMachineId);
    if (!mc) return;
    setPendingMay((ls) => [...ls, { key: nextId("p"), machineCatalogId: mc.id, tenMay: mc.tenMay, dongMay: mc.dongMay, ngayMua: todayISO() }]);
  };
  const removePendingMay = (key) => setPendingMay((ls) => ls.filter((l) => l.key !== key));
  const updatePendingDate = (key, ngayMua) => setPendingMay((ls) => ls.map((l) => (l.key === key ? { ...l, ngayMua } : l)));

  return (
    <Modal>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-medium">{initial ? "Sửa khách hàng" : "Thêm khách hàng"}</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
      </div>
      <div className="space-y-3">
        <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Tên khách hàng"
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div className="flex gap-2">
          <input className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Mã KH (tùy chọn)"
            value={form.maKH || ""} onChange={(e) => setForm({ ...form, maKH: e.target.value })} />
          <select className="w-36 border border-gray-300 rounded-lg px-2 py-2 text-sm" value={form.hang || ""} onChange={(e) => setForm({ ...form, hang: e.target.value })}>
            <option value="">Không hạng</option>
            {TIERS.map((t) => <option key={t} value={t}>{TIER_META[t].label}</option>)}
          </select>
        </div>
        <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Số điện thoại"
          value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Địa chỉ"
          value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
          {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={form.saleId} onChange={(e) => setForm({ ...form, saleId: e.target.value })}>
          {salesList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Package size={14} className="text-gray-400" />Máy lọc đã mua</p>
        <p className="text-xs text-gray-400 mb-2">Lõi lọc và linh phụ kiện không khai báo ở đây — kỹ thuật viên sẽ chọn khi thực hiện chăm sóc, hệ thống tự tính hạn thay dựa trên 3 loại lõi mặc định (123 / chức năng / RO).</p>
        {machineCatalog.length === 0 ? (
          <p className="text-xs text-gray-400">Danh mục máy lọc đang trống. Vào mục "Thiết bị" ở sidebar để thêm máy lọc trước.</p>
        ) : (
          <div className="flex gap-2 mb-2">
            <select className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm" value={pickMachineId} onChange={(e) => setPickMachineId(e.target.value)}>
              {machineCatalog.map((mc) => <option key={mc.id} value={mc.id}>{mc.tenMay}</option>)}
            </select>
            <button type="button" onClick={addPendingMay}
              className="bg-gray-900 text-white rounded-lg px-3 text-sm flex items-center gap-1.5 shrink-0"><Plus size={16} /> Thêm</button>
          </div>
        )}
        {pendingMay.length > 0 && (
          <div className="space-y-2">
            {pendingMay.map((m) => (
              <div key={m.key} className="border border-gray-200 rounded-lg p-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{m.tenMay}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-xs text-gray-400">Ngày mua:</span>
                    <input type="date" value={m.ngayMua} onChange={(e) => updatePendingDate(m.key, e.target.value)}
                      className="border border-gray-200 rounded-md text-xs px-1.5 py-1" />
                  </div>
                </div>
                <button onClick={() => removePendingMay(m.key)} className="text-gray-400 hover:text-red-600 shrink-0"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        )}
        {pendingMay.length === 0 && <p className="text-xs text-gray-400">Chưa thêm máy lọc nào cho khách hàng này.</p>}
      </div>

      <div className="flex gap-2 mt-5">
        <button onClick={onClose} className="flex-1 border border-gray-300 rounded-lg py-2 text-sm">Hủy</button>
        <button disabled={!form.name.trim()} onClick={() => form.name.trim() && onSave({ ...form, mayToAdd: pendingMay })}
          className="flex-1 bg-gray-900 text-white rounded-lg py-2 text-sm disabled:opacity-40">Lưu</button>
      </div>
    </Modal>
  );
}

function DetailPanel({ customer, onClose, onAddMay, onDeleteMay, onRequestDispatch, machineCatalog, canManageLoi, canRequestDispatch, salesList, onOpenHistoryDetail }) {
  const [machineId, setMachineId] = useState(machineCatalog[0]?.id || "");
  const saleName = salesList.find((s) => s.id === customer.saleId)?.name || "—";

  const allHistory = (customer.may || [])
    .flatMap((m) => (m.history || []).map((h) => ({ ...h, tenMay: m.tenMay, customer: customer.name, loi: (h.loaiLoiThay || []).join(", ") })))
    .sort((a, b) => (a.ngay < b.ngay ? 1 : -1));

  return (
    <Modal size="xl">
      <div className="flex justify-between items-start mb-5">
        <h3 className="text-lg font-medium flex items-center gap-2">{customer.name} <TierBadge hang={customer.hang} /></h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
      </div>

      {/* ---- Mục 1: Thông tin khách hàng ---- */}
      <div className="border border-gray-200 rounded-lg p-4 mb-5">
        <p className="text-sm font-medium mb-3 flex items-center gap-1.5"><Users size={14} className="text-gray-400" />Thông tin khách hàng</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
          <div><span className="text-gray-400 block text-xs">Mã KH</span><span className="text-gray-800">{customer.maKH || "—"}</span></div>
          <div><span className="text-gray-400 block text-xs">Hạng thành viên</span><span className="text-gray-800">{customer.hang ? <TierBadge hang={customer.hang} /> : "—"}</span></div>
          <div><span className="text-gray-400 block text-xs">Số điện thoại</span><span className="text-gray-800">{customer.phone || "—"}</span></div>
          <div><span className="text-gray-400 block text-xs">Khu vực</span><span className="text-gray-800">{customer.area}</span></div>
          <div className="col-span-2"><span className="text-gray-400 block text-xs">Địa chỉ</span><span className="text-gray-800">{customer.address || "—"}</span></div>
          <div><span className="text-gray-400 block text-xs">Sale phụ trách</span><span className="text-gray-800">{saleName}</span></div>
          <div><span className="text-gray-400 block text-xs">Số máy đang theo dõi</span><span className="text-gray-800">{(customer.may || []).length}</span></div>
        </div>
      </div>

      {/* ---- Mục 2: Danh sách máy lọc đã mua (không liên kết lõi lọc cụ thể) ---- */}
      <div className="mb-5">
        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Package size={14} className="text-gray-400" />Danh sách máy lọc đã mua ({(customer.may || []).length})</p>
        <div className="space-y-2">
          {(customer.may || []).map((m) => {
            const loiEntries = effectiveLoiForMachine(m);
            const worst = customerWorstStatus(loiEntries);
            const worstMeta = STATUS_META[worst.status];
            return (
              <div key={m.id} className="flex items-center justify-between gap-2 border border-gray-200 rounded-lg px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{m.tenMay}</p>
                  <p className="text-xs text-gray-400">Ngày mua: {m.ngayMua}{worst.due ? ` · Hạn thay lõi gần nhất: ${worst.due}` : ""}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-xs px-2 py-1 rounded-md font-medium ${worstMeta.bg} ${worstMeta.text}`}>{worstMeta.label}</span>
                  {canRequestDispatch && (
                    <button onClick={() => onRequestDispatch(customer.id, m.id)}
                      className="text-xs border border-gray-300 rounded-md px-2 py-1 hover:bg-gray-50 whitespace-nowrap">Tạo lịch chăm sóc</button>
                  )}
                  {canManageLoi && (
                    <button onClick={() => onDeleteMay(customer.id, m.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                  )}
                </div>
              </div>
            );
          })}
          {(customer.may || []).length === 0 && (
            <p className="text-center text-gray-400 py-5 text-sm border border-gray-200 rounded-lg">Chưa có máy lọc nào được ghi nhận.</p>
          )}
        </div>
        <p className="text-xs text-gray-400 mt-2">Trạng thái được tính tự động theo 3 loại lõi mặc định (Lõi 123 · 6 tháng, Lõi chức năng · 12 tháng, Lõi RO · 16 tháng), không phụ thuộc dòng máy hay bảng giá lõi cụ thể.</p>

        {canManageLoi && (
          <div className="mt-3">
            {machineCatalog.length === 0 ? (
              <p className="text-xs text-gray-400">Danh mục máy lọc đang trống. Vào mục "Thiết bị" ở sidebar để thêm máy lọc trước.</p>
            ) : (
              <div className="flex gap-2">
                <select className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm" value={machineId} onChange={(e) => setMachineId(e.target.value)}>
                  {machineCatalog.map((mc) => <option key={mc.id} value={mc.id}>{mc.tenMay}</option>)}
                </select>
                <button
                  onClick={() => {
                    const mc = machineCatalog.find((x) => x.id === machineId);
                    if (mc) onAddMay(customer.id, { tenMay: mc.tenMay, dongMay: mc.dongMay });
                  }}
                  className="bg-gray-900 text-white rounded-lg px-3 text-sm flex items-center gap-1.5 shrink-0"><Plus size={16} /> Thêm máy</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ---- Mục 3: Lịch sử thay lõi / hóa đơn ---- */}
      <div>
        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Receipt size={14} className="text-gray-400" />Hóa đơn / lịch sử thay lõi ({allHistory.length})</p>
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Ngày</th>
                <th className="text-left px-3 py-2 font-medium">Máy</th>
                <th className="text-left px-3 py-2 font-medium">Lõi đã thay</th>
                <th className="text-left px-3 py-2 font-medium">Tổng thanh toán</th>
                <th className="text-left px-3 py-2 font-medium">Sale điều phối</th>
                <th className="text-left px-3 py-2 font-medium">Kỹ thuật viên</th>
                <th className="text-left px-3 py-2 font-medium">Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {allHistory.map((h) => (
                <tr key={h.id} onClick={() => onOpenHistoryDetail(h)} className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer">
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{h.ngay}</td>
                  <td className="px-3 py-2 text-gray-800">{h.tenMay}</td>
                  <td className="px-3 py-2 text-gray-600">{h.loi || "—"}</td>
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap">
                    {h.giamGia > 0 && (
                      <div className="text-xs text-orange-400 line-through">{((h.chiPhi || 0) + h.giamGia).toLocaleString("vi-VN")} đ</div>
                    )}
                    <div className={h.giamGia > 0 ? "font-medium text-gray-800" : ""}>{h.chiPhi ? h.chiPhi.toLocaleString("vi-VN") + " đ" : "—"}</div>
                  </td>
                  <td className="px-3 py-2 text-gray-600">{h.saleTen || "—"}</td>
                  <td className="px-3 py-2 text-gray-600">{h.kyThuatVien || "—"}</td>
                  <td className="px-3 py-2 text-gray-600 truncate max-w-[160px]">{h.ghiChu || "—"}</td>
                </tr>
              ))}
              {allHistory.length === 0 && (
                <tr><td colSpan={7} className="text-center text-gray-400 py-5 text-sm">Chưa có hóa đơn / lịch sử thay lõi nào.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Modal>
  );
}

function CreateDispatchForm({ target, techList, salesList, defaultSaleId, canChooseSale, onClose, onConfirm }) {
  const [ngayHen, setNgayHen] = useState(todayISO());
  const [kyThuatId, setKyThuatId] = useState(techList[0]?.id || "");
  const [saleId, setSaleId] = useState(defaultSaleId || salesList[0]?.id || "");
  const lockedSaleName = salesList.find((s) => s.id === (defaultSaleId || saleId))?.name || "—";
  return (
    <Modal>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-medium">Tạo lịch chăm sóc</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
      </div>
      <div className="space-y-3">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Ngày hẹn</label>
          <input type="date" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            value={ngayHen} onChange={(e) => setNgayHen(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Kỹ thuật viên phụ trách</label>
          <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={kyThuatId} onChange={(e) => setKyThuatId(e.target.value)}>
            {techList.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Sale điều phối (dùng để tính doanh số / lương)</label>
          {canChooseSale ? (
            <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={saleId} onChange={(e) => setSaleId(e.target.value)}>
              {salesList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          ) : (
            <div className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-600">{lockedSaleName} <span className="text-xs text-gray-400">(tài khoản đang đăng nhập)</span></div>
          )}
        </div>
      </div>
      <div className="flex gap-2 mt-5">
        <button onClick={onClose} className="flex-1 border border-gray-300 rounded-lg py-2 text-sm">Hủy</button>
        <button disabled={!kyThuatId || !saleId} onClick={() => onConfirm({ ngayHen, kyThuatId, saleId })}
          className="flex-1 bg-gray-900 text-white rounded-lg py-2 text-sm disabled:opacity-40">Xác nhận</button>
      </div>
    </Modal>
  );
}

function HistoryDetailModal({ record, onClose }) {
  const tongTien = (record.chiPhi || 0) + (record.giamGia || 0);
  return (
    <Modal>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-medium">Chi tiết hóa đơn</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between"><span className="text-gray-500">Khách hàng</span><span className="font-medium">{record.customer}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Máy</span><span>{record.tenMay || "—"}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Lõi đã thay</span><span>{record.loi || "—"}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Ngày chăm sóc</span><span>{record.ngay}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Tổng tiền</span><span>{tongTien.toLocaleString("vi-VN")} đ</span></div>
        {record.giamGia > 0 && (
          <div className="flex justify-between"><span className="text-gray-500">Giảm giá</span><span className="text-rose-600">-{record.giamGia.toLocaleString("vi-VN")} đ</span></div>
        )}
        <div className="flex justify-between pt-1 border-t border-gray-100"><span className="text-gray-700 font-medium">Tổng thanh toán</span><span className="font-medium">{(record.chiPhi || 0).toLocaleString("vi-VN")} đ</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Sale điều phối</span><span>{record.saleTen || "—"}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Kỹ thuật viên</span><span>{record.kyThuatVien || "—"}</span></div>
        <div>
          <span className="text-gray-500">Ghi chú</span>
          <p className="mt-1 text-gray-700">{record.ghiChu || "Không có ghi chú."}</p>
        </div>
        {record.loiChiTiet && record.loiChiTiet.length > 0 && (
          <div>
            <span className="text-gray-500">Lõi cụ thể đã dùng (theo bảng giá)</span>
            <div className="mt-1 space-y-1">
              {record.loiChiTiet.map((l, i) => (
                <div key={i} className="flex justify-between text-gray-700 text-sm">
                  <span>{l.nhom ? `[${l.nhom}] ` : ""}{l.ten} x{l.soLuong}</span>
                  <span>{(l.gia * l.soLuong).toLocaleString("vi-VN")}đ</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {record.linhKien && record.linhKien.length > 0 && (
          <div>
            <span className="text-gray-500">Linh kiện đã thay</span>
            <div className="mt-1 space-y-1">
              {record.linhKien.map((p, i) => (
                <div key={i} className="flex justify-between text-gray-700 text-sm">
                  <span>{p.ten} x{p.soLuong}</span>
                  <span>{(p.gia * p.soLuong).toLocaleString("vi-VN")}đ</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {record.anh && (
          <div>
            <span className="text-gray-500">Ảnh thực hiện</span>
            <img src={record.anh} alt="Ảnh thực hiện" className="w-full h-40 object-cover rounded-lg border border-gray-200 mt-1" />
          </div>
        )}
      </div>
      <button onClick={onClose} className="w-full mt-5 border border-gray-300 rounded-lg py-2 text-sm">Đóng</button>
    </Modal>
  );
}

function CompleteDispatchForm({ order, machine, deviceCatalog, onClose, onComplete, techList, partsCatalog }) {
  const [phuPhi, setPhuPhi] = useState(""); // Phụ phí khác ngoài lõi/linh kiện (vd: công thợ, di chuyển) — cộng thêm vào tổng chi phí
  const [giamGia, setGiamGia] = useState(""); // Giảm giá do Sale nhập — trừ vào tổng chi phí cuối cùng
  const [kyThuatId, setKyThuatId] = useState(order.kyThuatId || techList[0].id);
  const [ghiChu, setGhiChu] = useState("");
  const [anh, setAnh] = useState(null);
  const [pickPartId, setPickPartId] = useState(partsCatalog[0]?.id || "");
  const [pickQty, setPickQty] = useState(1);
  const [usedParts, setUsedParts] = useState([]);

  // Trạng thái hiện tại (an toàn / đến hạn / quá hạn) của cả 3 loại lõi mặc định cho ĐÚNG máy này,
  // tính bằng effectiveLoiForMachine — nếu máy chưa từng thay lõi nào thì mốc tính là ngày mua máy,
  // nên ngay lần chăm sóc đầu tiên hệ thống đã biết chính xác loại lõi nào cần thay.
  const loiStatusByType = useMemo(() => (machine ? effectiveLoiForMachine(machine) : []), [machine]);

  // Loại lõi MẶC ĐỊNH (Lõi 123 / Lõi chức năng / Lõi RO) thực sự đến hạn và đã thay trong lần này —
  // đây là lựa chọn DUY NHẤT dùng để tính lại hạn bảo trì (effectiveLoiForMachine). Chỉ khi một
  // loại được chọn (tick) ở đây thì hệ thống mới cho chọn lõi cụ thể tương ứng bên dưới, và chỉ
  // loại được tick mới được tính lại chu kỳ mới.
  // QUAN TRỌNG: KHÔNG tự động tick sẵn — dù một loại lõi đang "Đến hạn"/"Quá hạn", kỹ thuật viên
  // PHẢI tự tick xác nhận đã thực sự thay loại đó trong lần chăm sóc này. Nếu tự động tick sẵn,
  // rất dễ xảy ra trường hợp chỉ thay 1 trong nhiều loại lõi đến hạn nhưng hệ thống lại tính lại
  // hạn (về "An toàn") cho cả những loại chưa thực sự được thay.
  const [selectedGenericLoi, setSelectedGenericLoi] = useState([]);
  const toggleGenericLoi = (loaiLoi) => setSelectedGenericLoi((ls) =>
    ls.includes(loaiLoi) ? ls.filter((x) => x !== loaiLoi) : [...ls, loaiLoi]);

  // Lõi cụ thể theo dòng máy (từ bảng giá LÕI LỌC), được lọc theo ĐÚNG nhóm (nhom) của loại lõi
  // mặc định đang chọn ở trên — vd tick "Lõi 123 (bộ)" thì chỉ hiện các lõi cụ thể thuộc nhóm
  // "Lõi 123 (bộ)" của đúng dòng máy này. Việc này chỉ phục vụ tra giá / tính chi phí, không ảnh
  // hưởng đến việc tính hạn thay lõi (đã tách riêng ở checkbox phía trên).
  const machineDevicesByNhom = useMemo(() => {
    const map = {};
    GENERIC_LOI_TYPES.forEach((g) => {
      map[g.loaiLoi] = machine?.dongMay ? deviceCatalog.filter((d) => d.dongMay === machine.dongMay && d.nhom === g.loaiLoi) : [];
    });
    return map;
  }, [machine, deviceCatalog]);
  const [pickDeviceIdByNhom, setPickDeviceIdByNhom] = useState({});
  const [pickQtyByNhom, setPickQtyByNhom] = useState({});
  const [usedLoi, setUsedLoi] = useState([]);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file) setAnh(URL.createObjectURL(file));
  };

  const partsTotal = usedParts.reduce((sum, p) => sum + p.gia * p.soLuong, 0);
  const addPart = () => {
    const p = partsCatalog.find((x) => x.id === pickPartId);
    if (!p || pickQty < 1) return;
    setUsedParts((ls) => {
      const existing = ls.find((l) => l.partId === p.id);
      if (existing) return ls.map((l) => (l.partId === p.id ? { ...l, soLuong: l.soLuong + pickQty } : l));
      return [...ls, { key: nextId("up"), partId: p.id, ten: p.ten, gia: p.gia, soLuong: pickQty }];
    });
    setPickQty(1);
  };
  const removePart = (key) => setUsedParts((ls) => ls.filter((l) => l.key !== key));

  const loiTotal = usedLoi.reduce((sum, l) => sum + l.gia * l.soLuong, 0);
  const addLoiForNhom = (nhom) => {
    const list = machineDevicesByNhom[nhom] || [];
    const qty = pickQtyByNhom[nhom] || 1;
    const pickId = pickDeviceIdByNhom[nhom] || list[0]?.id;
    const d = list.find((x) => x.id === pickId);
    if (!d || qty < 1) return;
    setUsedLoi((ls) => {
      const existing = ls.find((l) => l.deviceId === d.id);
      if (existing) return ls.map((l) => (l.deviceId === d.id ? { ...l, soLuong: l.soLuong + qty } : l));
      return [...ls, { key: nextId("ul"), deviceId: d.id, dongMay: d.dongMay, nhom, ten: d.loaiLoi, gia: d.gia, soLuong: qty }];
    });
    setPickQtyByNhom((p) => ({ ...p, [nhom]: 1 }));
  };
  const removeLoi = (key) => setUsedLoi((ls) => ls.filter((l) => l.key !== key));

  // Chi phí = tổng lõi đã chọn + tổng linh kiện đã chọn + phụ phí khác (nếu có) - giảm giá (nếu có).
  // Không cho nhập tay số tiền tùy ý — tránh sai lệch giữa hóa đơn và các món đã dùng. Giảm giá không
  // được vượt quá tổng trước giảm giá (không cho ra số âm).
  // subtotal = "Tổng tiền" (trước khi giảm giá); grandTotal = "Tổng thanh toán" (sau khi giảm giá).
  const subtotal = partsTotal + loiTotal + (Number(phuPhi) || 0);
  const giamGiaApplied = Math.min(Number(giamGia) || 0, subtotal);
  const grandTotal = subtotal - giamGiaApplied;

  return (
    <Modal size="lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-medium">Hoàn thành & ghi nhận chăm sóc</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
      </div>
      {machine && <p className="text-xs text-gray-400 -mt-2 mb-3">Máy: <span className="text-gray-600 font-medium">{machine.tenMay}</span>{machine.dongMay ? ` · Dòng máy: ${machine.dongMay}` : ""}</p>}
      <div className="space-y-3">
        <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={kyThuatId} onChange={(e) => setKyThuatId(e.target.value)}>
          {techList.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
        </select>
        <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Ghi chú (đã thay lõi gì, tình trạng máy...)"
          rows={2} value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} />
        <label className="flex items-center gap-2 text-sm border border-dashed border-gray-300 rounded-lg px-3 py-2 cursor-pointer text-gray-500 hover:bg-gray-50">
          <Camera size={16} /> {anh ? "Đã chọn ảnh" : "Upload ảnh thực hiện"}
          <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </label>
        {anh && <img src={anh} alt="Ảnh thực hiện" className="w-full h-32 object-cover rounded-lg border border-gray-200" />}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-sm font-medium mb-1 flex items-center gap-1.5"><Clock size={14} className="text-gray-400" />Lõi đã thay thực tế trong lần này (tính lại hạn bảo trì)</p>
        <p className="text-xs text-gray-400 mb-2">Danh sách dưới đây hiển thị trạng thái hiện tại của cả 3 loại lõi (tính theo ngày mua máy nếu chưa từng thay, hoặc ngày thay gần nhất của từng loại). <strong>Chỉ tick vào loại lõi mà kỹ thuật viên đã THỰC SỰ thay trong lần chăm sóc này</strong> — nếu chỉ thay 1 trong nhiều loại đang đến hạn/quá hạn, chỉ tick đúng loại đó, các loại còn lại để nguyên (không tick) để hệ thống tiếp tục cảnh báo đúng.</p>
        <div className="space-y-2">
          {GENERIC_LOI_TYPES.map((g) => {
            const checked = selectedGenericLoi.includes(g.loaiLoi);
            const optionsForNhom = machineDevicesByNhom[g.loaiLoi] || [];
            const itemsForNhom = usedLoi.filter((l) => l.nhom === g.loaiLoi);
            const st = loiStatusByType.find((e) => e.loaiLoi === g.loaiLoi);
            return (
              <div key={g.loaiLoi} className={`border rounded-lg px-3 py-2.5 ${checked ? "border-gray-900 bg-gray-50" : "border-gray-200"}`}>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={checked} onChange={() => toggleGenericLoi(g.loaiLoi)} />
                  <span>{g.loaiLoi} <span className="text-gray-400">· chu kỳ {g.chuKy} tháng</span></span>
                  {st && (
                    <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ml-auto shrink-0 ${STATUS_META[st.status].bg} ${STATUS_META[st.status].text}`}>
                      {STATUS_META[st.status].label} · hạn {st.due}
                    </span>
                  )}
                </label>
                {checked && (
                  <div className="mt-2 pl-6">
                    {optionsForNhom.length === 0 ? (
                      <p className="text-xs text-gray-400">
                        {machine?.dongMay
                          ? "Chưa có lõi nào trong bảng giá thuộc nhóm này cho dòng máy này. Vào mục \"Thiết bị\" ở sidebar để bổ sung."
                          : "Máy này chưa xác định dòng máy nên chưa có lõi cụ thể để chọn. Vào mục \"Thiết bị\" ở sidebar để gán dòng máy trước."}
                      </p>
                    ) : (
                      <div className="flex gap-2 mb-2">
                        <select className="flex-1 border border-gray-300 rounded-lg px-2 py-1.5 text-sm"
                          value={pickDeviceIdByNhom[g.loaiLoi] ?? optionsForNhom[0]?.id ?? ""}
                          onChange={(e) => setPickDeviceIdByNhom((p) => ({ ...p, [g.loaiLoi]: e.target.value }))}>
                          {optionsForNhom.map((d) => <option key={d.id} value={d.id}>{d.loaiLoi} · {d.gia.toLocaleString("vi-VN")}đ</option>)}
                        </select>
                        <input type="number" min={1} value={pickQtyByNhom[g.loaiLoi] ?? 1}
                          onChange={(e) => setPickQtyByNhom((p) => ({ ...p, [g.loaiLoi]: Number(e.target.value) || 1 }))}
                          className="w-16 border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
                        <button type="button" onClick={() => addLoiForNhom(g.loaiLoi)}
                          className="bg-gray-900 text-white rounded-lg px-3 text-sm flex items-center gap-1.5 shrink-0"><Plus size={15} /> Thêm</button>
                      </div>
                    )}
                    {itemsForNhom.length > 0 && (
                      <div className="space-y-1.5">
                        {itemsForNhom.map((l) => (
                          <div key={l.key} className="flex items-center justify-between text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white">
                            <span>{l.ten} <span className="text-gray-400">x{l.soLuong}</span></span>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-600">{(l.gia * l.soLuong).toLocaleString("vi-VN")}đ</span>
                              <button onClick={() => removeLoi(l.key)} className="text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Settings size={14} className="text-gray-400" />Linh kiện đã thay (tùy chọn)</p>
        {partsCatalog.length === 0 ? (
          <p className="text-xs text-gray-400">Danh mục linh kiện đang trống. Vào mục "Thiết bị" ở sidebar để thêm linh kiện trước.</p>
        ) : (
          <div className="flex gap-2 mb-2">
            <select className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm" value={pickPartId} onChange={(e) => setPickPartId(e.target.value)}>
              {partsCatalog.map((p) => <option key={p.id} value={p.id}>{p.ten} · {p.gia.toLocaleString("vi-VN")}đ</option>)}
            </select>
            <input type="number" min={1} value={pickQty} onChange={(e) => setPickQty(Number(e.target.value) || 1)}
              className="w-16 border border-gray-300 rounded-lg px-2 py-2 text-sm" />
            <button type="button" onClick={addPart}
              className="bg-gray-900 text-white rounded-lg px-3 text-sm flex items-center gap-1.5 shrink-0"><Plus size={16} /> Thêm</button>
          </div>
        )}
        {usedParts.length > 0 && (
          <div className="space-y-1.5">
            {usedParts.map((p) => (
              <div key={p.key} className="flex items-center justify-between text-sm border border-gray-200 rounded-lg px-2.5 py-1.5">
                <span>{p.ten} <span className="text-gray-400">x{p.soLuong}</span></span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">{(p.gia * p.soLuong).toLocaleString("vi-VN")}đ</span>
                  <button onClick={() => removePart(p.key)} className="text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Phụ phí khác (đ) — công thợ, di chuyển... (tùy chọn)</label>
          <input type="number" min={0} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="0"
            value={phuPhi} onChange={(e) => setPhuPhi(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Giảm giá (đ) — Sale nhập số tiền giảm cho khách (tùy chọn)</label>
          <input type="number" min={0} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="0"
            value={giamGia} onChange={(e) => setGiamGia(e.target.value)} />
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="bg-gray-900 rounded-lg px-4 py-3 flex justify-between items-center">
          <div>
            <p className="text-xs text-gray-300">Chi tiết</p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Lõi {loiTotal.toLocaleString("vi-VN")}đ + Linh kiện {partsTotal.toLocaleString("vi-VN")}đ
              {Number(phuPhi) > 0 ? ` + Phụ phí ${Number(phuPhi).toLocaleString("vi-VN")}đ` : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-300">{giamGiaApplied > 0 ? "Tổng thanh toán" : "Tổng chi phí"}</p>
            {giamGiaApplied > 0 && (
              <p className="text-xs text-gray-400 line-through">{subtotal.toLocaleString("vi-VN")} đ</p>
            )}
            <p className="text-lg font-medium text-white">{grandTotal.toLocaleString("vi-VN")} đ</p>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-1.5">
          Tổng tiền (trước giảm giá): {subtotal.toLocaleString("vi-VN")}đ
          {giamGiaApplied > 0 ? ` · Giảm giá: -${giamGiaApplied.toLocaleString("vi-VN")}đ · Tổng thanh toán: ${grandTotal.toLocaleString("vi-VN")}đ` : ""}
          . Chi phí trên hóa đơn được tính tự động từ các lõi và linh kiện đã chọn ở trên, không nhập tay.
        </p>
      </div>

      <div className="flex gap-2 mt-5">
        <button onClick={onClose} className="flex-1 border border-gray-300 rounded-lg py-2 text-sm">Hủy</button>
        <button onClick={() => onComplete({ chiPhi: grandTotal, giamGia: giamGiaApplied, kyThuatId, ghiChu, anh, linhKien: usedParts.map(({ key, ...rest }) => rest), loaiLoiThay: selectedGenericLoi, loiChiTiet: usedLoi.map(({ key, ...rest }) => rest) })}
          className="flex-1 bg-gray-900 text-white rounded-lg py-2 text-sm">Xác nhận hoàn thành</button>
      </div>
    </Modal>
  );
}

function DateRangeFilter({ label, from, to, setFrom, setTo }) {
  const applyToday = () => { const t = todayISO(); setFrom(t); setTo(t); };
  const applyWeek = () => {
    const now = new Date();
    const day = (now.getDay() + 6) % 7;
    const monday = new Date(now); monday.setDate(now.getDate() - day);
    const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
    setFrom(monday.toISOString().slice(0, 10));
    setTo(sunday.toISOString().slice(0, 10));
  };
  const applyMonth = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setFrom(start.toISOString().slice(0, 10));
    setTo(end.toISOString().slice(0, 10));
  };
  return (
    <div className="flex items-center gap-2 mb-4 flex-wrap">
      <span className="text-xs text-gray-500">{label}</span>
      <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" />
      <span className="text-xs text-gray-400">đến</span>
      <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" />
      <button onClick={applyToday} className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 hover:bg-gray-50">Hôm nay</button>
      <button onClick={applyWeek} className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 hover:bg-gray-50">Tuần này</button>
      <button onClick={applyMonth} className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 hover:bg-gray-50">Tháng này</button>
      {(from || to) && (
        <button onClick={() => { setFrom(""); setTo(""); }}
          className="text-xs text-gray-500 border border-gray-300 rounded-lg px-2 py-1.5 hover:bg-gray-50">Xóa lọc</button>
      )}
    </div>
  );
}

function PersonDetailModal({ person, icon: Icon, roleLabel, extraStat, history, onClose, onOpenHistoryDetail }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const filteredHistory = useMemo(
    () => history.filter((h) => (!from || h.ngay >= from) && (!to || h.ngay <= to)),
    [history, from, to]
  );
  const total = filteredHistory.reduce((sum, h) => sum + (h.chiPhi || 0), 0);
  const rangeLabel = from || to ? `${from || "…"} đến ${to || "…"}` : "Toàn bộ thời gian";
  const handleExportPdf = () => {
    // Build HTML content programmatically to avoid relying on window.open() (which popup blockers may reject)
    const rows = filteredHistory.map((h) => `
      <tr>
        <td>${h.ngay}</td>
        <td>${h.customer || "—"}</td>
        <td>${h.tenMay || "—"}</td>
        <td>${h.loi || "—"}</td>
        <td>${((h.chiPhi || 0) + (h.giamGia || 0)).toLocaleString("vi-VN")} đ</td>
        <td>${h.giamGia ? "-" + h.giamGia.toLocaleString("vi-VN") + " đ" : "—"}</td>
        <td>${h.chiPhi ? h.chiPhi.toLocaleString("vi-VN") + " đ" : "—"}</td>
        <td>${h.ghiChu || "—"}</td>
      </tr>`);
    const emptyRow = filteredHistory.length === 0
      ? `<tr><td colspan="8" style="text-align:center">Không có hóa đơn nào trong khoảng thời gian này.</td></tr>` : "";
    const htmlContent = `<!DOCTYPE html><html><head><title>Bảng kê hóa đơn</title>
      <style>
        body { font-family: Arial, Helvetica, sans-serif; padding: 24px; color: #111827; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        p { font-size: 13px; color: #374151; margin: 4px 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
        th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: left; }
        th { background: #f9fafb; }
        @media print { body { padding: 0; } }
      </style>
      </head><body>
        <h1>AquaCare CRM — Bảng kê hóa đơn</h1>
        <p>${person.name ? `${roleLabel}: <strong>${person.name}</strong> · SĐT: ${person.phone || "—"} · Địa chỉ: ${person.address || "—"}` : ""}</p>
        <p>Khoảng thời gian: <strong>${rangeLabel}</strong> · Số hóa đơn: <strong>${filteredHistory.length}</strong> · Tổng thanh toán: <strong>${total.toLocaleString("vi-VN")} đ</strong></p>
        <table>
          <thead><tr><th>Ngày</th><th>Khách hàng</th><th>Máy</th><th>Lõi đã thay</th><th>Tổng tiền</th><th>Giảm giá</th><th>Tổng thanh toán</th><th>Ghi chú</th></tr></thead>
          <tbody>${rows.join("") || emptyRow}</tbody>
        </table>
      </body></html>`;
    // Use an invisible iframe to print — no popup needed, works even with strict popup blockers
    let iframe = document.getElementById("_pdf_print_iframe");
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.id = "_pdf_print_iframe";
      iframe.style.cssText = "position:fixed;width:0;height:0;border:0;top:-9999px;left:-9999px;";
      document.body.appendChild(iframe);
    }
    const iframeDoc = iframe.contentWindow?.document;
    if (!iframeDoc) return;
    iframeDoc.open();
    iframeDoc.write(htmlContent);
    iframeDoc.close();
    setTimeout(() => {
      try { iframe.contentWindow.focus(); iframe.contentWindow.print(); } catch (err) { window.print(); }
    }, 300);
  };

  return (
    <Modal size="xl">
      <div>
        <div className="flex justify-between items-start mb-5">
          <h3 className="text-lg font-medium flex items-center gap-2"><Icon size={18} className="text-gray-400" />{person.name}</h3>
          <div className="flex items-center gap-2">
            <button onClick={handleExportPdf} className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex items-center gap-1.5 hover:bg-gray-50">
              <Download size={15} /> Xuất PDF
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
          </div>
        </div>

        {/* ---- Thông tin nhân viên ---- */}
        <div className="border border-gray-200 rounded-lg p-4 mb-5">
          <p className="text-sm font-medium mb-3 flex items-center gap-1.5"><Users size={14} className="text-gray-400" />Thông tin {roleLabel}</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
            <div><span className="text-gray-400 block text-xs">Số điện thoại</span><span className="text-gray-800">{person.phone || "—"}</span></div>
            <div><span className="text-gray-400 block text-xs">{extraStat.label}</span><span className="text-gray-800">{extraStat.value}</span></div>
            <div className="col-span-2"><span className="text-gray-400 block text-xs">Địa chỉ</span><span className="text-gray-800">{person.address || "—"}</span></div>
          </div>
        </div>

        {/* ---- Lọc hóa đơn theo thời gian ---- */}
        <DateRangeFilter label="Lọc hóa đơn theo ngày chăm sóc:" from={from} to={to} setFrom={setFrom} setTo={setTo} />
        <p className="text-xs text-gray-400 -mt-2 mb-3">Xuất PDF sẽ lấy đúng dữ liệu theo bộ lọc thời gian hiện tại ({rangeLabel}).</p>

        {/* ---- Tổng quan hóa đơn ---- */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 flex items-center gap-1"><ClipboardList size={13} />Số hóa đơn</p>
            <p className="text-xl font-medium mt-1">{filteredHistory.length}</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-3">
            <p className="text-xs text-gray-300 flex items-center gap-1">Tổng thanh toán</p>
            <p className="text-xl font-medium mt-1 text-white">{total.toLocaleString("vi-VN")} đ</p>
          </div>
        </div>

        {/* ---- Danh sách hóa đơn ---- */}
        <div>
          <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Receipt size={14} className="text-gray-400" />Hóa đơn ({filteredHistory.length})</p>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="text-left px-3 py-2 font-medium">Ngày</th>
                  <th className="text-left px-3 py-2 font-medium">Khách hàng</th>
                  <th className="text-left px-3 py-2 font-medium">Máy</th>
                  <th className="text-left px-3 py-2 font-medium">Lõi đã thay</th>
                  <th className="text-left px-3 py-2 font-medium">Tổng thanh toán</th>
                  <th className="text-left px-3 py-2 font-medium">Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((h) => (
                  <tr key={h.id} onClick={() => onOpenHistoryDetail(h)} className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer">
                    <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{h.ngay}</td>
                    <td className="px-3 py-2 text-gray-900">{h.customer}</td>
                    <td className="px-3 py-2 text-gray-600">{h.tenMay}</td>
                    <td className="px-3 py-2 text-gray-600">{h.loi || "—"}</td>
                    <td className="px-3 py-2 text-gray-600 whitespace-nowrap">
                      {h.giamGia > 0 && (
                        <div className="text-xs text-orange-400 line-through">{((h.chiPhi || 0) + h.giamGia).toLocaleString("vi-VN")} đ</div>
                      )}
                      <div className={h.giamGia > 0 ? "font-medium text-gray-800" : ""}>{h.chiPhi ? h.chiPhi.toLocaleString("vi-VN") + " đ" : "—"}</div>
                    </td>
                    <td className="px-3 py-2 text-gray-600 truncate max-w-[160px]">{h.ghiChu || "—"}</td>
                  </tr>
                ))}
                {filteredHistory.length === 0 && (
                  <tr><td colSpan={6} className="text-center text-gray-400 py-5 text-sm">Không có hóa đơn nào trong khoảng thời gian này.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function SimpleListManager({
  title, subtitle, icon: Icon, people, countLabel, onAdd, onRename, onDelete, onExport, onImport,
  revenueMap, kpiFrom, kpiTo, setKpiFrom, setKpiTo, kpiFilterId, setKpiFilterId, onSelectPerson,
}) {
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [editingPhone, setEditingPhone] = useState("");
  const [editingAddress, setEditingAddress] = useState("");

  const visiblePeople = kpiFilterId ? people.filter((p) => p.id === kpiFilterId) : people;
  const kpiTotals = useMemo(() => visiblePeople.reduce((acc, p) => {
    const r = revenueMap[p.id] || { count: 0, total: 0 };
    return { count: acc.count + r.count, total: acc.total + r.total };
  }, { count: 0, total: 0 }), [visiblePeople, revenueMap]);

  return (
    <>
      <div className="flex justify-between items-start mb-1 gap-2 flex-wrap">
        <h1 className="text-lg font-medium text-gray-900">{title}</h1>
        <div className="flex gap-2">
          <ImportExportBar onExport={onExport} onImport={onImport} />
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">{subtitle}</p>

      <div className="grid grid-cols-3 gap-2 mb-2">
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Tên thành viên mới"
          value={newName} onChange={(e) => setNewName(e.target.value)} />
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Số điện thoại"
          value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Địa chỉ"
          value={newAddress} onChange={(e) => setNewAddress(e.target.value)} />
      </div>
      <div className="flex justify-end mb-4">
        <button disabled={!newName.trim()}
          onClick={() => { if (newName.trim()) { onAdd({ name: newName.trim(), phone: newPhone.trim(), address: newAddress.trim() }); setNewName(""); setNewPhone(""); setNewAddress(""); } }}
          className="bg-gray-900 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-40 flex items-center gap-1.5">
          <Plus size={15} /> Thêm
        </button>
      </div>

      <div className="border border-gray-100 bg-gray-50/60 rounded-lg p-3 mb-4">
        <p className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1.5"><BarChart3 size={13} />Doanh số / KPI nhân viên</p>
        <DateRangeFilter label="Khoảng thời gian:" from={kpiFrom} to={kpiTo} setFrom={setKpiFrom} setTo={setKpiTo} />
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-500">Xem theo nhân viên:</span>
          <select className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" value={kpiFilterId} onChange={(e) => setKpiFilterId(e.target.value)}>
            <option value="">Tất cả nhân viên</option>
            {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <span className="text-xs text-gray-400 ml-auto">Tổng: <span className="font-medium text-gray-700">{kpiTotals.count} hóa đơn · {kpiTotals.total.toLocaleString("vi-VN")} đ</span></span>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Tên</th>
              <th className="text-left px-3 py-2 font-medium">SĐT</th>
              <th className="text-left px-3 py-2 font-medium">Địa chỉ</th>
              <th className="text-left px-3 py-2 font-medium">{countLabel.header}</th>
              <th className="text-left px-3 py-2 font-medium">Số HĐ</th>
              <th className="text-left px-3 py-2 font-medium">Doanh thu</th>
              <th className="text-left px-3 py-2 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {visiblePeople.map((p) => {
              const r = revenueMap[p.id] || { count: 0, total: 0 };
              const editing = editingId === p.id;
              return (
                <tr key={p.id} className="border-t border-gray-100 align-top">
                  <td className="px-3 py-2">
                    {editing ? (
                      <input autoFocus value={editingName} onChange={(e) => setEditingName(e.target.value)}
                        className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" />
                    ) : (
                      <button onClick={() => onSelectPerson(p)} className="flex items-center gap-2 text-gray-900 font-medium hover:underline">
                        <Icon size={14} className="text-gray-400 shrink-0" />{p.name}
                      </button>
                    )}
                  </td>
                  <td className="px-3 py-2 text-gray-600">
                    {editing ? (
                      <input value={editingPhone} onChange={(e) => setEditingPhone(e.target.value)}
                        className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" />
                    ) : (p.phone || "—")}
                  </td>
                  <td className="px-3 py-2 text-gray-600">
                    {editing ? (
                      <input value={editingAddress} onChange={(e) => setEditingAddress(e.target.value)}
                        className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" />
                    ) : <span className="truncate max-w-[200px] block">{p.address || "—"}</span>}
                  </td>
                  <td className="px-3 py-2 text-gray-600">{countLabel.value(p)}</td>
                  <td className="px-3 py-2 text-gray-600">{r.count}</td>
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{r.total.toLocaleString("vi-VN")} đ</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      {editing ? (
                        <button onClick={() => { if (editingName.trim()) onRename(p.id, { name: editingName.trim(), phone: editingPhone.trim(), address: editingAddress.trim() }); setEditingId(null); }}
                          className="text-gray-400 hover:text-green-600"><Check size={15} /></button>
                      ) : (
                        <button onClick={() => { setEditingId(p.id); setEditingName(p.name); setEditingPhone(p.phone || ""); setEditingAddress(p.address || ""); }}
                          className="text-gray-400 hover:text-gray-700"><Pencil size={15} /></button>
                      )}
                      <button disabled={people.length <= 1} onClick={() => onDelete(p.id)}
                        className="text-gray-400 hover:text-red-600 disabled:opacity-30 disabled:hover:text-gray-400"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {visiblePeople.length === 0 && (
              <tr><td colSpan={7} className="text-center text-gray-400 py-6 text-sm">Không có nhân viên phù hợp bộ lọc.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400 mt-2">Cần giữ lại ít nhất một thành viên để phân bổ dữ liệu; xóa một người sẽ tự động chuyển việc đang phụ trách sang người còn lại. Doanh thu/Số HĐ tính theo hóa đơn đã hoàn thành trong khoảng thời gian đã chọn ở trên.</p>
    </>
  );
}

function MachineCatalogTable({ machines, deviceCatalog, onAdd, onRename, onDelete, onExport, onImport }) {
  const dongMayOptions = useMemo(() => Array.from(new Set(deviceCatalog.map((d) => d.dongMay))).sort(), [deviceCatalog]);
  const blankForm = { tenMay: "", dongMay: "", ghiChu: "" };
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(blankForm);
  const [query, setQuery] = useState("");

  const filtered = machines.filter((m) =>
    m.tenMay.toLowerCase().includes(query.toLowerCase()) || (m.dongMay || "").toLowerCase().includes(query.toLowerCase()));

  const submitAdd = () => {
    if (!form.tenMay.trim()) return;
    onAdd({ tenMay: form.tenMay.trim(), dongMay: form.dongMay, ghiChu: form.ghiChu.trim() });
    setForm(blankForm);
  };
  const startEdit = (m) => { setEditingId(m.id); setEditForm({ tenMay: m.tenMay, dongMay: m.dongMay || "", ghiChu: m.ghiChu || "" }); };
  const submitEdit = () => {
    if (!editForm.tenMay.trim()) return;
    onRename(editingId, { tenMay: editForm.tenMay.trim(), dongMay: editForm.dongMay, ghiChu: editForm.ghiChu.trim() });
    setEditingId(null);
  };

  return (
    <>
      <div className="flex justify-between items-start mb-1 gap-2 flex-wrap">
        <h1 className="text-lg font-medium text-gray-900">Máy lọc</h1>
        <div className="flex gap-2">
          <ImportExportBar onExport={onExport} onImport={onImport} />
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">Danh mục máy lọc khách hàng đã mua. Mỗi máy có thể liên kết tới một "dòng máy" trong bảng giá Lõi lọc để kỹ thuật viên tra lõi cụ thể và tính chi phí khi chăm sóc — hạn thay lõi vẫn tính theo 3 loại lõi mặc định, không phụ thuộc liên kết này.</p>

      <div className="grid grid-cols-3 gap-2 mb-2">
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Tên máy, ví dụ: Máy lọc nước RO Kangaroo KG100EHC"
          value={form.tenMay} onChange={(e) => setForm({ ...form, tenMay: e.target.value })} />
        <select className="border border-gray-300 rounded-lg px-2 py-2 text-sm" value={form.dongMay} onChange={(e) => setForm({ ...form, dongMay: e.target.value })}>
          <option value="">— Chưa xác định dòng máy —</option>
          {dongMayOptions.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Ghi chú (tùy chọn)"
          value={form.ghiChu} onChange={(e) => setForm({ ...form, ghiChu: e.target.value })} />
      </div>
      <div className="flex justify-end mb-4">
        <button disabled={!form.tenMay.trim()}
          onClick={submitAdd}
          className="bg-gray-900 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-40 flex items-center gap-1.5">
          <Plus size={15} /> Thêm máy
        </button>
      </div>

      <div className="relative mb-3 max-w-xs">
        <Search size={15} className="absolute left-2.5 top-2.5 text-gray-400" />
        <input className="w-full border border-gray-300 rounded-lg pl-8 pr-3 py-2 text-sm"
          placeholder="Tìm tên máy hoặc dòng máy..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Tên máy</th>
              <th className="text-left px-3 py-2 font-medium">Dòng máy (liên kết bảng giá lõi)</th>
              <th className="text-left px-3 py-2 font-medium">Ghi chú</th>
              <th className="text-left px-3 py-2 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id} className="border-t border-gray-100 align-top">
                {editingId === m.id ? (
                  <>
                    <td className="px-3 py-2"><input value={editForm.tenMay} onChange={(e) => setEditForm({ ...editForm, tenMay: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" /></td>
                    <td className="px-3 py-2">
                      <select value={editForm.dongMay} onChange={(e) => setEditForm({ ...editForm, dongMay: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full">
                        <option value="">— Chưa xác định —</option>
                        {dongMayOptions.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-2"><input value={editForm.ghiChu} onChange={(e) => setEditForm({ ...editForm, ghiChu: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" /></td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button onClick={submitEdit} className="text-gray-400 hover:text-green-600"><Check size={15} /></button>
                        <button onClick={() => onDelete(m.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-3 py-2"><span className="flex items-center gap-2"><Wrench size={14} className="text-gray-400 shrink-0" />{m.tenMay}</span></td>
                    <td className="px-3 py-2 text-gray-600">{m.dongMay || <span className="text-amber-600">Chưa xác định</span>}</td>
                    <td className="px-3 py-2 text-gray-400">{m.ghiChu || "—"}</td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button onClick={() => startEdit(m)} className="text-gray-400 hover:text-gray-700"><Pencil size={15} /></button>
                        <button onClick={() => onDelete(m.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={4} className="text-center text-gray-400 py-6 text-sm">Không tìm thấy máy phù hợp trong danh mục.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400 mt-2">Máy chưa xác định dòng máy vẫn tính hạn thay lõi bình thường (theo 3 loại lõi mặc định) — chỉ ảnh hưởng đến việc gợi ý lõi cụ thể ở phần Điều phối kỹ thuật.</p>
    </>
  );
}

function LoiCatalogTable({ devices, onAdd, onRename, onDelete, onExport, onImport }) {
  const blankForm = { dongMay: "", loaiLoi: "", gia: "", nhom: GENERIC_LOI_TYPES[0].loaiLoi };
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(blankForm);
  const [query, setQuery] = useState("");

  const filtered = devices.filter((d) =>
    d.dongMay.toLowerCase().includes(query.toLowerCase()) || d.loaiLoi.toLowerCase().includes(query.toLowerCase()));

  const nhomBadge = (nhom) => {
    const meta = { "Lõi 123 (bộ)": "bg-blue-50 text-blue-700", "Lõi chức năng (bộ)": "bg-purple-50 text-purple-700", "Lõi RO (cái)": "bg-teal-50 text-teal-700" };
    return <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${meta[nhom] || "bg-gray-50 text-gray-500"}`}>{nhom || "Chưa gán nhóm"}</span>;
  };

  const submitAdd = () => {
    if (!form.dongMay.trim() || !form.loaiLoi.trim() || !form.gia) return;
    onAdd({ dongMay: form.dongMay.trim(), loaiLoi: form.loaiLoi.trim(), gia: Number(form.gia), nhom: form.nhom });
    setForm(blankForm);
  };
  const startEdit = (d) => { setEditingId(d.id); setEditForm({ dongMay: d.dongMay, loaiLoi: d.loaiLoi, gia: d.gia, nhom: d.nhom || GENERIC_LOI_TYPES[0].loaiLoi }); };
  const submitEdit = () => {
    if (!editForm.dongMay.trim() || !editForm.loaiLoi.trim() || !editForm.gia) return;
    onRename(editingId, { dongMay: editForm.dongMay.trim(), loaiLoi: editForm.loaiLoi.trim(), gia: Number(editForm.gia), nhom: editForm.nhom });
    setEditingId(null);
  };

  return (
    <>
      <div className="flex justify-between items-start mb-1 gap-2 flex-wrap">
        <h1 className="text-lg font-medium text-gray-900">Bảng giá lõi lọc theo dòng máy</h1>
        <div className="flex gap-2">
          <ImportExportBar onExport={onExport} onImport={onImport} />
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">Bảng giá lõi lọc cụ thể theo từng dòng máy (nhập từ file LÕI LỌC). Mỗi lõi được gán vào 1 trong 3 nhóm lõi mặc định (Lõi 123 / Lõi chức năng / Lõi RO) — kỹ thuật viên ở phần Điều phối kỹ thuật chỉ được chọn lõi cụ thể đúng nhóm khi đến hạn thay loại lõi tương ứng. Nhóm này không dùng để tính hạn thay lõi (hạn thay luôn tính theo 3 loại lõi mặc định).</p>

      <div className="grid grid-cols-5 gap-2 mb-2">
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Dòng máy, ví dụ: Kangaroo"
          value={form.dongMay} onChange={(e) => setForm({ ...form, dongMay: e.target.value })} />
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Loại lõi, ví dụ: Bộ 123 thô"
          value={form.loaiLoi} onChange={(e) => setForm({ ...form, loaiLoi: e.target.value })} />
        <select className="border border-gray-300 rounded-lg px-2 py-2 text-sm" value={form.nhom} onChange={(e) => setForm({ ...form, nhom: e.target.value })}>
          {GENERIC_LOI_TYPES.map((g) => <option key={g.loaiLoi} value={g.loaiLoi}>{g.loaiLoi}</option>)}
        </select>
        <input type="number" className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Đơn giá (đ)"
          value={form.gia} onChange={(e) => setForm({ ...form, gia: e.target.value })} />
        <button disabled={!form.dongMay.trim() || !form.loaiLoi.trim() || !form.gia}
          onClick={submitAdd}
          className="bg-gray-900 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-40 flex items-center justify-center gap-1.5">
          <Plus size={15} /> Thêm lõi
        </button>
      </div>

      <div className="relative mb-3 max-w-xs">
        <Search size={15} className="absolute left-2.5 top-2.5 text-gray-400" />
        <input className="w-full border border-gray-300 rounded-lg pl-8 pr-3 py-2 text-sm"
          placeholder="Tìm dòng máy hoặc loại lõi..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Dòng máy</th>
              <th className="text-left px-3 py-2 font-medium">Loại lõi</th>
              <th className="text-left px-3 py-2 font-medium">Nhóm</th>
              <th className="text-left px-3 py-2 font-medium">Đơn giá</th>
              <th className="text-left px-3 py-2 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((d) => (
              <tr key={d.id} className="border-t border-gray-100 align-top">
                {editingId === d.id ? (
                  <>
                    <td className="px-3 py-2"><input value={editForm.dongMay} onChange={(e) => setEditForm({ ...editForm, dongMay: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" /></td>
                    <td className="px-3 py-2"><input value={editForm.loaiLoi} onChange={(e) => setEditForm({ ...editForm, loaiLoi: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" /></td>
                    <td className="px-3 py-2">
                      <select value={editForm.nhom} onChange={(e) => setEditForm({ ...editForm, nhom: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full">
                        {GENERIC_LOI_TYPES.map((g) => <option key={g.loaiLoi} value={g.loaiLoi}>{g.loaiLoi}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-2"><input type="number" value={editForm.gia} onChange={(e) => setEditForm({ ...editForm, gia: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-28" /></td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button onClick={submitEdit} className="text-gray-400 hover:text-green-600"><Check size={15} /></button>
                        <button onClick={() => onDelete(d.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-3 py-2"><span className="flex items-center gap-2"><Package size={14} className="text-gray-400 shrink-0" />{d.dongMay}</span></td>
                    <td className="px-3 py-2 text-gray-700">{d.loaiLoi}</td>
                    <td className="px-3 py-2">{nhomBadge(d.nhom)}</td>
                    <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{d.gia.toLocaleString("vi-VN")} đ</td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button onClick={() => startEdit(d)} className="text-gray-400 hover:text-gray-700"><Pencil size={15} /></button>
                        <button onClick={() => onDelete(d.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="text-center text-gray-400 py-6 text-sm">Không tìm thấy lõi phù hợp trong danh mục.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function PartsCatalogTable({ parts, onAdd, onRename, onDelete, onExport, onImport }) {
  const [newTen, setNewTen] = useState("");
  const [newGia, setNewGia] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTen, setEditTen] = useState("");
  const [editGia, setEditGia] = useState("");

  return (
    <>
      <div className="flex justify-between items-start mb-1 gap-2 flex-wrap">
        <h1 className="text-lg font-medium text-gray-900">Linh phụ kiện</h1>
        <div className="flex gap-2">
          <ImportExportBar onExport={onExport} onImport={onImport} />
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">Bảng giá linh phụ kiện thay thế/sửa chữa, không theo chu kỳ bảo trì định kỳ.</p>

      <div className="flex gap-2 mb-4">
        <input className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Tên linh kiện, ví dụ: Bơm"
          value={newTen} onChange={(e) => setNewTen(e.target.value)} />
        <input type="number" className="w-40 border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Đơn giá (đ)"
          value={newGia} onChange={(e) => setNewGia(e.target.value)} />
        <button disabled={!newTen.trim() || !newGia}
          onClick={() => { if (newTen.trim() && newGia) { onAdd(newTen.trim(), Number(newGia)); setNewTen(""); setNewGia(""); } }}
          className="bg-gray-900 text-white rounded-lg px-3 text-sm disabled:opacity-40 flex items-center gap-1.5">
          <Plus size={15} /> Thêm
        </button>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Tên linh kiện</th>
              <th className="text-left px-3 py-2 font-medium">Đơn giá</th>
              <th className="text-left px-3 py-2 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p) => (
              <tr key={p.id} className="border-t border-gray-100">
                <td className="px-3 py-2">
                  {editingId === p.id ? (
                    <input autoFocus value={editTen} onChange={(e) => setEditTen(e.target.value)}
                      className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" />
                  ) : (
                    <span className="flex items-center gap-2"><Settings size={14} className="text-gray-400" />{p.ten}</span>
                  )}
                </td>
                <td className="px-3 py-2 text-gray-600">
                  {editingId === p.id ? (
                    <input type="number" value={editGia} onChange={(e) => setEditGia(e.target.value)}
                      className="border border-gray-300 rounded-md px-2 py-1 text-sm w-32" />
                  ) : `${p.gia.toLocaleString("vi-VN")} đ`}
                </td>
                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    {editingId === p.id ? (
                      <button onClick={() => { if (editTen.trim() && editGia) onRename(p.id, editTen.trim(), Number(editGia)); setEditingId(null); }}
                        className="text-gray-400 hover:text-green-600"><Check size={15} /></button>
                    ) : (
                      <button onClick={() => { setEditingId(p.id); setEditTen(p.ten); setEditGia(p.gia); }}
                        className="text-gray-400 hover:text-gray-700"><Pencil size={15} /></button>
                    )}
                    <button onClick={() => onDelete(p.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {parts.length === 0 && (
              <tr><td colSpan={3} className="text-center text-gray-400 py-6 text-sm">Chưa có linh kiện nào trong danh mục.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function DeviceManager({
  devices, onAddDevice, onRenameDevice, onDeleteDevice, onExportDevices, onImportDevices,
  parts, onAddPart, onRenamePart, onDeletePart, onExportParts, onImportParts,
  machines, onAddMachine, onRenameMachine, onDeleteMachine, onExportMachines, onImportMachines,
}) {
  const [tab, setTab] = useState("may");
  return (
    <>
      <div className="flex gap-1 mb-4 bg-gray-50 border border-gray-100 rounded-lg p-1 w-fit">
        <button onClick={() => setTab("may")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm ${tab === "may" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
          <Wrench size={14} /> Máy lọc
        </button>
        <button onClick={() => setTab("loi")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm ${tab === "loi" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
          <Package size={14} /> Lõi lọc
        </button>
        <button onClick={() => setTab("parts")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm ${tab === "parts" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
          <Settings size={14} /> Linh phụ kiện
        </button>
      </div>
      {tab === "may" && (
        <MachineCatalogTable machines={machines} deviceCatalog={devices} onAdd={onAddMachine} onRename={onRenameMachine} onDelete={onDeleteMachine}
          onExport={onExportMachines} onImport={onImportMachines} />
      )}
      {tab === "loi" && (
        <LoiCatalogTable devices={devices} onAdd={onAddDevice} onRename={onRenameDevice} onDelete={onDeleteDevice}
          onExport={onExportDevices} onImport={onImportDevices} />
      )}
      {tab === "parts" && (
        <PartsCatalogTable parts={parts} onAdd={onAddPart} onRename={onRenamePart} onDelete={onDeletePart}
          onExport={onExportParts} onImport={onImportParts} />
      )}
    </>
  );
}

const ROLE_META = {
  admin: { label: "Admin", badge: "bg-gray-900 text-white" },
  sale: { label: "Sale", badge: "bg-blue-100 text-blue-800" },
  tech: { label: "Kỹ thuật", badge: "bg-purple-100 text-purple-800" },
};

function Sidebar({ page, setPage, role }) {
  const allItems = [
    { key: "customers", label: "Khách hàng", icon: Users, roles: ["admin", "sale"] },
    { key: "device", label: "Thiết bị", icon: Package, roles: ["admin"] },
    { key: "dispatch", label: "Điều phối kỹ thuật", icon: ClipboardList, roles: ["admin", "sale", "tech"] },
    { key: "history", label: "Hóa đơn", icon: Receipt, roles: ["admin", "sale", "tech"] },
    { key: "sale", label: "Quản lý Sale", icon: UserCog, roles: ["admin"] },
    { key: "tech", label: "Quản lý kỹ thuật viên", icon: Wrench, roles: ["admin"] },
    { key: "report", label: "Báo cáo", icon: BarChart3, disabled: true, roles: ["admin"] },
    { key: "perm", label: "Phân quyền", icon: ShieldCheck, disabled: true, roles: ["admin"] },
  ];
  const items = allItems.filter((it) => it.roles.includes(role));
  return (
    <div className="w-52 shrink-0 border-r border-gray-100 pr-3">
      <div className="flex items-center gap-2 px-2 pb-3 mb-2 border-b border-gray-100">
        <LayoutDashboard size={18} className="text-gray-700" />
        <span className="font-medium text-sm">AquaCare CRM</span>
      </div>
      <div className="flex flex-col gap-1">
        {items.map((it) => {
          const Icon = it.icon;
          const active = page === it.key;
          return (
            <button key={it.key} disabled={it.disabled} onClick={() => setPage(it.key)}
              className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm text-left
                ${active ? "bg-gray-900 text-white" : it.disabled ? "text-gray-300 cursor-not-allowed" : "text-gray-600 hover:bg-gray-50"}`}>
              <Icon size={15} /> {it.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function RoleSwitcher({ role, setRole, salesList, techList, currentSaleId, setCurrentSaleId, currentTechId, setCurrentTechId }) {
  return (
    <div className="flex items-center gap-2 mb-4 flex-wrap bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
      <span className={`text-xs px-2 py-1 rounded-md font-medium ${ROLE_META[role].badge}`}>{ROLE_META[role].label}</span>
      <span className="text-xs text-gray-400">Đăng nhập với vai trò:</span>
      <select className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="admin">Admin</option>
        <option value="sale">Sale</option>
        <option value="tech">Kỹ thuật</option>
      </select>
      {role === "sale" && (
        <>
          <span className="text-xs text-gray-400">Tài khoản:</span>
          <select className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" value={currentSaleId} onChange={(e) => setCurrentSaleId(e.target.value)}>
            {salesList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </>
      )}
      {role === "tech" && (
        <>
          <span className="text-xs text-gray-400">Tài khoản:</span>
          <select className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" value={currentTechId} onChange={(e) => setCurrentTechId(e.target.value)}>
            {techList.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
          </select>
        </>
      )}
    </div>
  );
}

export default function AdminCRM() {
  const seed = useMemo(() => seedData(), []);
  const [customers, setCustomers] = useState(seed.customers);
  const [dispatchOrders, setDispatchOrders] = useState(seed.dispatchOrders);
  const [salesList, setSalesList] = useState(SALES_SEED);
  const [techList, setTechList] = useState(KY_THUAT_SEED);
  const [deviceCatalog, setDeviceCatalog] = useState(DEVICE_CATALOG_SEED);
  const [partsCatalog, setPartsCatalog] = useState(PARTS_CATALOG_SEED);
  const [machineCatalog, setMachineCatalog] = useState(MACHINE_CATALOG_SEED);
  const [page, setPage] = useState("customers");

  const [role, setRole] = useState("admin");
  const [currentSaleId, setCurrentSaleId] = useState(SALES_SEED[0].id);
  const [currentTechId, setCurrentTechId] = useState(KY_THUAT_SEED[0].id);
  const PAGES_BY_ROLE = { admin: null, sale: ["customers", "dispatch", "history"], tech: ["dispatch", "history"] };
  const changeRole = (newRole) => {
    setRole(newRole);
    const allowed = PAGES_BY_ROLE[newRole];
    if (allowed && !allowed.includes(page)) setPage(allowed[0]);
  };
  const currentTechName = techList.find((k) => k.id === currentTechId)?.name;
  const canManageCustomers = role === "admin";
  const canManageDevices = role === "admin";
  const canManageLoi = role === "admin";
  const canRequestDispatch = role === "admin" || role === "sale";
  const canReassignSale = role === "admin";
  const canAssignTech = role === "admin";
  const canAdvanceOrder = (o) => role === "admin" || (role === "tech" && o.kyThuatId === currentTechId);
  const canDeleteOrder = (o, stageKey) => role === "admin" || (role === "sale" && stageKey === "cho_chot_lich");

  const [query, setQuery] = useState("");
  const [areaFilter, setAreaFilter] = useState("Tất cả");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [hangFilter, setHangFilter] = useState("Tất cả");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [completingOrder, setCompletingOrder] = useState(null);
  const [creatingDispatchFor, setCreatingDispatchFor] = useState(null);
  const [historyDetail, setHistoryDetail] = useState(null);
  const [saleDetailId, setSaleDetailId] = useState(null);
  const [techDetailId, setTechDetailId] = useState(null);
  const [dispatchFrom, setDispatchFrom] = useState("");
  const [dispatchTo, setDispatchTo] = useState("");
  const [historyFrom, setHistoryFrom] = useState("");
  const [historyTo, setHistoryTo] = useState("");
  const [customerDueFrom, setCustomerDueFrom] = useState("");
  const [customerDueTo, setCustomerDueTo] = useState("");
  const [saleKpiFrom, setSaleKpiFrom] = useState("");
  const [saleKpiTo, setSaleKpiTo] = useState("");
  const [saleKpiFilterId, setSaleKpiFilterId] = useState("");
  const [techKpiFrom, setTechKpiFrom] = useState("");
  const [techKpiTo, setTechKpiTo] = useState("");
  const [techKpiFilterId, setTechKpiFilterId] = useState("");
  const inRange = (dateStr, from, to) => (!from || dateStr >= from) && (!to || dateStr <= to);

  const findCustomer = (id) => customers.find((c) => c.id === id);
  const findMachine = (customerId, machineId) => findCustomer(customerId)?.may?.find((m) => m.id === machineId);

  const rows = useMemo(() => {
    const base = customers.map((c) => ({ ...c, worst: customerWorstStatus(effectiveLoiForCustomer(c)) }));
    return role === "sale" ? base.filter((c) => c.saleId === currentSaleId) : base;
  }, [customers, role, currentSaleId]);

  const filtered = useMemo(() => {
    const rank = { overdue: 2, due: 1, safe: 0 };
    const map = { "Quá hạn": "overdue", "Đến hạn": "due", "An toàn": "safe" };
    return rows
      .filter((c) => areaFilter === "Tất cả" || c.area === areaFilter)
      .filter((c) => statusFilter === "Tất cả" || c.worst.status === map[statusFilter])
      .filter((c) => hangFilter === "Tất cả" || c.hang === hangFilter)
      .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query) || c.address.toLowerCase().includes(query.toLowerCase()) || (c.maKH || "").includes(query))
      .filter((c) => !(customerDueFrom || customerDueTo) || (c.worst.due && inRange(c.worst.due, customerDueFrom, customerDueTo)))
      .sort((a, b) => rank[b.worst.status] - rank[a.worst.status] || a.worst.daysLeft - b.worst.daysLeft);
  }, [rows, areaFilter, statusFilter, hangFilter, query, customerDueFrom, customerDueTo]);

  const stats = useMemo(() => ({
    total: rows.length,
    overdue: rows.filter((c) => c.worst.status === "overdue").length,
    due: rows.filter((c) => c.worst.status === "due").length,
    safe: rows.filter((c) => c.worst.status === "safe").length,
  }), [rows]);

  const saveCustomer = (form) => {
    const { mayToAdd, ...rest } = form;
    const newMayItems = (mayToAdd || []).map((item) => ({
      id: nextId("my"), tenMay: item.tenMay, dongMay: item.dongMay, ngayMua: item.ngayMua, history: [],
    }));
    if (editing) {
      setCustomers((cs) => cs.map((c) => (c.id === editing.id ? { ...c, ...rest, may: [...(c.may || []), ...newMayItems] } : c)));
    } else {
      setCustomers((cs) => [...cs, { ...rest, id: nextId("c"), may: newMayItems }]);
    }
    setShowForm(false); setEditing(null);
  };
  const deleteCustomer = (id) => setCustomers((cs) => cs.filter((c) => c.id !== id));
  const reassignSale = (id, saleId) => setCustomers((cs) => cs.map((c) => (c.id === id ? { ...c, saleId } : c)));
  const addMay = (customerId, mayInfo) => setCustomers((cs) => cs.map((c) =>
    c.id === customerId ? { ...c, may: [...(c.may || []), { ...mayInfo, id: nextId("my"), ngayMua: todayISO(), history: [] }] } : c));
  const deleteMay = (customerId, mayId) => setCustomers((cs) => cs.map((c) =>
    c.id === customerId ? { ...c, may: (c.may || []).filter((m) => m.id !== mayId) } : c));

  const requestDispatch = (customerId, machineId) => setCreatingDispatchFor({ customerId, machineId });
  const confirmCreateDispatch = ({ ngayHen, kyThuatId, saleId }) => {
    const { customerId, machineId } = creatingDispatchFor;
    setDispatchOrders((ds) => [...ds, {
      id: nextId("d"), customerId, machineId, ngayHen, kyThuatId, saleId,
      trangThai: "cho_chot_lich", chiPhi: null, ghiChu: "", anh: null, loaiLoiThay: [], linhKien: [], loiChiTiet: [],
    }]);
    setCreatingDispatchFor(null);
    setDetailId(null);
  };
  const advanceStage = (orderId, nextStage) => setDispatchOrders((ds) => ds.map((o) => (o.id === orderId ? { ...o, trangThai: nextStage } : o)));
  const assignTech = (orderId, kyThuatId) => setDispatchOrders((ds) => ds.map((o) => (o.id === orderId ? { ...o, kyThuatId } : o)));
  const deleteDispatchOrder = (orderId) => setDispatchOrders((ds) => ds.filter((o) => o.id !== orderId));

  const addDevice = (fields) => setDeviceCatalog((ds) => [...ds, { id: nextId("dv"), ...fields }]);
  const renameDevice = (id, fields) => setDeviceCatalog((ds) => ds.map((d) => (d.id === id ? { ...d, ...fields } : d)));
  const deleteDevice = (id) => setDeviceCatalog((ds) => ds.filter((d) => d.id !== id));

  const addPart = (ten, gia) => setPartsCatalog((ps) => [...ps, { id: nextId("pk"), ten, gia }]);
  const renamePart = (id, ten, gia) => setPartsCatalog((ps) => ps.map((p) => (p.id === id ? { ...p, ten, gia } : p)));
  const deletePart = (id) => setPartsCatalog((ps) => ps.filter((p) => p.id !== id));

  const addMachine = (fields) => setMachineCatalog((ms) => [...ms, { id: nextId("mc"), ...fields }]);
  const renameMachine = (id, fields) => setMachineCatalog((ms) => ms.map((m) => (m.id === id ? { ...m, ...fields } : m)));
  const deleteMachine = (id) => setMachineCatalog((ms) => ms.filter((m) => m.id !== id));

  const addSale = (fields) => setSalesList((ls) => [...ls, { id: nextId("s"), ...fields }]);
  const renameSale = (id, fields) => setSalesList((ls) => ls.map((s) => (s.id === id ? { ...s, ...fields } : s)));
  const deleteSale = (id) => {
    if (salesList.length <= 1) return;
    const fallback = salesList.find((s) => s.id !== id).id;
    setCustomers((cs) => cs.map((c) => (c.saleId === id ? { ...c, saleId: fallback } : c)));
    setSalesList((ls) => ls.filter((s) => s.id !== id));
  };

  const addTech = (fields) => setTechList((ls) => [...ls, { id: nextId("k"), ...fields }]);
  const renameTech = (id, fields) => setTechList((ls) => ls.map((k) => (k.id === id ? { ...k, ...fields } : k)));
  const deleteTech = (id) => {
    if (techList.length <= 1) return;
    const fallback = techList.find((k) => k.id !== id).id;
    setDispatchOrders((ds) => ds.map((o) => (o.kyThuatId === id ? { ...o, kyThuatId: fallback } : o)));
    setTechList((ls) => ls.filter((k) => k.id !== id));
  };

  const completeOrder = ({ chiPhi, giamGia, kyThuatId, ghiChu, anh, linhKien, loaiLoiThay, loiChiTiet }) => {
    const order = completingOrder;
    setDispatchOrders((ds) => ds.map((o) => (o.id === order.id ? { ...o, trangThai: "hoan_thanh", chiPhi, giamGia, kyThuatId, ghiChu, anh, linhKien, loaiLoiThay, loiChiTiet } : o)));
    setCustomers((cs) => cs.map((c) => {
      if (c.id !== order.customerId) return c;
      const effectiveSaleId = order.saleId || c.saleId;
      return {
        ...c,
        may: (c.may || []).map((m) => m.id === order.machineId ? {
          ...m,
          history: [...(m.history || []), {
            id: nextId("h"), ngay: todayISO(), chiPhi, giamGia, loaiLoiThay,
            kyThuatId,
            kyThuatVien: techList.find((k) => k.id === kyThuatId)?.name,
            saleId: effectiveSaleId,
            saleTen: salesList.find((s) => s.id === effectiveSaleId)?.name || "",
            ghiChu, anh, linhKien, loiChiTiet,
          }],
        } : m),
      };
    }));
    setCompletingOrder(null);
  };

  const detailCustomer = findCustomer(detailId);

  const allHistory = useMemo(() => {
    const list = [];
    customers.forEach((c) => (c.may || []).forEach((m) => (m.history || []).forEach((h) => list.push({
      ...h, customer: c.name, tenMay: m.tenMay, loi: (h.loaiLoiThay || []).join(", "),
    }))));
    return list.sort((a, b) => (a.ngay < b.ngay ? 1 : -1));
  }, [customers]);

  const selectedSale = salesList.find((s) => s.id === saleDetailId);
  const selectedSaleHistory = useMemo(
    () => allHistory.filter((h) => h.saleId === saleDetailId),
    [allHistory, saleDetailId]
  );
  const selectedTech = techList.find((k) => k.id === techDetailId);
  const selectedTechHistory = useMemo(
    () => allHistory.filter((h) => h.kyThuatId === techDetailId),
    [allHistory, techDetailId]
  );

  const filteredDispatchOrders = useMemo(
    () => dispatchOrders
      .filter((o) => inRange(o.ngayHen, dispatchFrom, dispatchTo))
      .filter((o) => role !== "tech" || o.kyThuatId === currentTechId),
    [dispatchOrders, dispatchFrom, dispatchTo, role, currentTechId]
  );
  const filteredHistory = useMemo(
    () => allHistory
      .filter((h) => inRange(h.ngay, historyFrom, historyTo))
      .filter((h) => role !== "tech" || h.kyThuatVien === currentTechName)
      .filter((h) => role !== "sale" || h.saleId === currentSaleId),
    [allHistory, historyFrom, historyTo, role, currentTechName, currentSaleId]
  );

  // Tổng quan hóa đơn: dùng cho card "Số hóa đơn / Tổng thanh toán / Trung bình mỗi hóa đơn"
  const billStats = useMemo(() => {
    const count = filteredHistory.length;
    const total = filteredHistory.reduce((sum, h) => sum + (h.chiPhi || 0), 0);
    const avg = count > 0 ? Math.round(total / count) : 0;
    return { count, total, avg };
  }, [filteredHistory]);

  // Doanh số theo Sale điều phối — phục vụ tính lương/hoa hồng theo danh số cho từng Sale
  const revenueBySale = useMemo(() => {
    const map = {};
    filteredHistory.forEach((h) => {
      const key = h.saleId || "unknown";
      if (!map[key]) map[key] = { saleId: key, ten: h.saleTen || "Chưa xác định", count: 0, total: 0 };
      map[key].count += 1;
      map[key].total += h.chiPhi || 0;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filteredHistory]);

  // Doanh số theo Kỹ thuật viên thực hiện — phục vụ tính lương/hoa hồng theo công việc đã hoàn thành
  const revenueByTech = useMemo(() => {
    const map = {};
    filteredHistory.forEach((h) => {
      const key = h.kyThuatId || h.kyThuatVien || "unknown";
      if (!map[key]) map[key] = { key, ten: h.kyThuatVien || "Chưa xác định", count: 0, total: 0 };
      map[key].count += 1;
      map[key].total += h.chiPhi || 0;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filteredHistory]);

  // Doanh số theo Sale, dùng riêng cho trang "Quản lý Sale" — có bộ lọc thời gian độc lập với trang Hóa đơn
  const saleRevenueMap = useMemo(() => {
    const map = {};
    allHistory
      .filter((h) => inRange(h.ngay, saleKpiFrom, saleKpiTo))
      .forEach((h) => {
        if (!h.saleId) return;
        if (!map[h.saleId]) map[h.saleId] = { count: 0, total: 0 };
        map[h.saleId].count += 1;
        map[h.saleId].total += h.chiPhi || 0;
      });
    return map;
  }, [allHistory, saleKpiFrom, saleKpiTo]);

  // Doanh số theo Kỹ thuật viên, dùng riêng cho trang "Quản lý kỹ thuật viên" — bộ lọc thời gian độc lập
  const techRevenueMap = useMemo(() => {
    const map = {};
    allHistory
      .filter((h) => inRange(h.ngay, techKpiFrom, techKpiTo))
      .forEach((h) => {
        if (!h.kyThuatId) return;
        if (!map[h.kyThuatId]) map[h.kyThuatId] = { count: 0, total: 0 };
        map[h.kyThuatId].count += 1;
        map[h.kyThuatId].total += h.chiPhi || 0;
      });
    return map;
  }, [allHistory, techKpiFrom, techKpiTo]);

  // ---------- Import / Export handlers ----------
  const exportCustomers = () => {
    const csv = toCSV(filtered, [
      { label: "Tên khách hàng", value: (c) => c.name },
      { label: "Mã KH", value: (c) => c.maKH || "" },
      { label: "Hạng thành viên", value: (c) => c.hang || "" },
      { label: "Số điện thoại", value: (c) => c.phone },
      { label: "Địa chỉ", value: (c) => c.address },
      { label: "Khu vực", value: (c) => c.area },
      { label: "Sale phụ trách", value: (c) => salesList.find((s) => s.id === c.saleId)?.name || "" },
      { label: "Trạng thái", value: (c) => STATUS_META[c.worst.status].label },
    ]);
    downloadCSV("khach_hang.csv", csv);
  };
  const importCustomers = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1); // bỏ dòng tiêu đề
    const newCustomers = rows
      .filter((r) => r[0] && r[0].trim())
      .map((r) => {
        const [name, maKH, hang, phone, address, area, saleName] = r;
        const sale = salesList.find((s) => s.name === saleName?.trim());
        const hangTrim = (hang || "").trim().toUpperCase();
        return {
          id: nextId("c"), name: name.trim(), maKH: (maKH || "").trim(), hang: TIERS.includes(hangTrim) ? hangTrim : "",
          phone: (phone || "").trim(), address: (address || "").trim(),
          area: AREAS.includes(area?.trim()) ? area.trim() : AREAS[0],
          saleId: sale ? sale.id : salesList[0].id,
          may: [],
        };
      });
    if (newCustomers.length > 0) setCustomers((cs) => [...cs, ...newCustomers]);
  };

  const exportDevices = () => {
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
    const rows = parseCSV(text).slice(1);
    const validNhom = GENERIC_LOI_TYPES.map((g) => g.loaiLoi);
    const newDevices = rows
      .filter((r) => r[0] && r[0].trim())
      .map((r) => {
        const [dongMay, loaiLoi, nhom, gia] = r;
        return {
          id: nextId("dv"), dongMay: dongMay.trim(), loaiLoi: (loaiLoi || "").trim(),
          nhom: validNhom.includes((nhom || "").trim()) ? nhom.trim() : validNhom[0],
          gia: Number(gia) || 0,
        };
      });
    if (newDevices.length > 0) setDeviceCatalog((ds) => [...ds, ...newDevices]);
  };

  const exportParts = () => {
    const csv = toCSV(partsCatalog, [
      { label: "Tên linh kiện", value: (p) => p.ten },
      { label: "Đơn giá (đ)", value: (p) => p.gia },
    ]);
    downloadCSV("linh_phu_kien.csv", csv);
  };
  const importParts = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);
    const newParts = rows
      .filter((r) => r[0] && r[0].trim())
      .map((r) => ({ id: nextId("pk"), ten: r[0].trim(), gia: Number(r[1]) || 0 }));
    if (newParts.length > 0) setPartsCatalog((ps) => [...ps, ...newParts]);
  };

  const exportMachines = () => {
    const csv = toCSV(machineCatalog, [
      { label: "Tên máy", value: (m) => m.tenMay },
      { label: "Dòng máy (liên kết bảng giá lõi)", value: (m) => m.dongMay || "" },
      { label: "Ghi chú", value: (m) => m.ghiChu || "" },
    ]);
    downloadCSV("may_loc.csv", csv);
  };
  const importMachines = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);
    const newMachines = rows
      .filter((r) => r[0] && r[0].trim())
      .map((r) => ({ id: nextId("mc"), tenMay: r[0].trim(), dongMay: (r[1] || "").trim(), ghiChu: (r[2] || "").trim() }));
    if (newMachines.length > 0) setMachineCatalog((ms) => [...ms, ...newMachines]);
  };

  const exportSales = () => {
    const csv = toCSV(salesList, [
      { label: "Tên", value: (s) => s.name },
      { label: "Số điện thoại", value: (s) => s.phone || "" },
      { label: "Địa chỉ", value: (s) => s.address || "" },
    ]);
    downloadCSV("danh_sach_sale.csv", csv);
  };
  const importSales = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);
    const newSales = rows.filter((r) => r[0] && r[0].trim()).map((r) => ({ id: nextId("s"), name: r[0].trim(), phone: (r[1] || "").trim(), address: (r[2] || "").trim() }));
    if (newSales.length > 0) setSalesList((ls) => [...ls, ...newSales]);
  };

  const exportTechs = () => {
    const csv = toCSV(techList, [
      { label: "Tên", value: (k) => k.name },
      { label: "Số điện thoại", value: (k) => k.phone || "" },
      { label: "Địa chỉ", value: (k) => k.address || "" },
    ]);
    downloadCSV("danh_sach_ky_thuat.csv", csv);
  };
  const importTechs = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);
    const newTechs = rows.filter((r) => r[0] && r[0].trim()).map((r) => ({ id: nextId("k"), name: r[0].trim(), phone: (r[1] || "").trim(), address: (r[2] || "").trim() }));
    if (newTechs.length > 0) setTechList((ls) => [...ls, ...newTechs]);
  };

  const exportBills = () => {
    const csv = toCSV(filteredHistory, [
      { label: "Ngày", value: (h) => h.ngay },
      { label: "Khách hàng", value: (h) => h.customer },
      { label: "Máy", value: (h) => h.tenMay },
      { label: "Lõi đã thay", value: (h) => h.loi || "" },
      { label: "Tổng tiền (đ)", value: (h) => (h.chiPhi || 0) + (h.giamGia || 0) },
      { label: "Giảm giá (đ)", value: (h) => h.giamGia || 0 },
      { label: "Tổng thanh toán (đ)", value: (h) => h.chiPhi || 0 },
      { label: "Sale điều phối", value: (h) => h.saleTen || "" },
      { label: "Kỹ thuật viên", value: (h) => h.kyThuatVien || "" },
      { label: "Ghi chú", value: (h) => h.ghiChu || "" },
    ]);
    downloadCSV("hoa_don.csv", csv);
  };
  // ---------- end Import / Export handlers ----------

  return (
    <div className="w-full max-w-6xl mx-auto p-4 font-sans flex gap-5">
      <Sidebar page={page} setPage={setPage} role={role} />

      <div className="flex-1 min-w-0">
        <RoleSwitcher
          role={role} setRole={changeRole}
          salesList={salesList} techList={techList}
          currentSaleId={currentSaleId} setCurrentSaleId={setCurrentSaleId}
          currentTechId={currentTechId} setCurrentTechId={setCurrentTechId}
        />
        {page === "customers" && role !== "tech" && (
          <>
            <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
              <div>
                <h1 className="text-lg font-medium text-gray-900">Quản lý khách hàng</h1>
                <p className="text-sm text-gray-500">Rule engine tự động tính hạn thay lõi theo 3 loại lõi mặc định (Lõi 123 · 6 tháng, Lõi chức năng · 12 tháng, Lõi RO · 16 tháng) cho mọi máy khách hàng sở hữu</p>
              </div>
              {canManageCustomers && (
                <div className="flex gap-2">
                  <ImportExportBar onExport={exportCustomers} onImport={importCustomers} />
                  <button onClick={() => { setEditing(null); setShowForm(true); }}
                    className="bg-gray-900 text-white rounded-lg px-3 py-2 text-sm flex items-center gap-1.5">
                    <Plus size={15} /> Thêm khách hàng
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-4 gap-3 mb-4">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 flex items-center gap-1"><Users size={13} />Tổng khách hàng</p>
                <p className="text-xl font-medium mt-1">{stats.total}</p>
              </div>
              <div className="bg-red-50 rounded-lg p-3">
                <p className="text-xs text-red-700 flex items-center gap-1"><AlertTriangle size={13} />Quá hạn</p>
                <p className="text-xl font-medium mt-1 text-red-800">{stats.overdue}</p>
              </div>
              <div className="bg-amber-50 rounded-lg p-3">
                <p className="text-xs text-amber-700 flex items-center gap-1"><Clock size={13} />Đến hạn 7 ngày</p>
                <p className="text-xl font-medium mt-1 text-amber-800">{stats.due}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3">
                <p className="text-xs text-green-700 flex items-center gap-1"><CheckCircle2 size={13} />An toàn</p>
                <p className="text-xl font-medium mt-1 text-green-800">{stats.safe}</p>
              </div>
            </div>

            <div className="flex gap-2 mb-3 flex-wrap">
              <div className="relative flex-1 min-w-[180px]">
                <Search size={15} className="absolute left-2.5 top-2.5 text-gray-400" />
                <input className="w-full border border-gray-300 rounded-lg pl-8 pr-3 py-2 text-sm"
                  placeholder="Tìm tên, mã KH, SĐT hoặc địa chỉ..." value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <select className="border border-gray-300 rounded-lg px-2 py-2 text-sm" value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}>
                <option>Tất cả</option>
                {AREAS.map((a) => <option key={a}>{a}</option>)}
              </select>
              <select className="border border-gray-300 rounded-lg px-2 py-2 text-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option>Tất cả</option><option>Quá hạn</option><option>Đến hạn</option><option>An toàn</option>
              </select>
              <select className="border border-gray-300 rounded-lg px-2 py-2 text-sm" value={hangFilter} onChange={(e) => setHangFilter(e.target.value)}>
                <option>Tất cả</option>
                {TIERS.map((t) => <option key={t} value={t}>{TIER_META[t].label}</option>)}
              </select>
            </div>

            <DateRangeFilter label="Lọc theo hạn thay lõi:" from={customerDueFrom} to={customerDueTo} setFrom={setCustomerDueFrom} setTo={setCustomerDueTo} />

            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">Trạng thái</th>
                    <th className="text-left px-3 py-2 font-medium">Khách hàng</th>
                    <th className="text-left px-3 py-2 font-medium">Hạng</th>
                    <th className="text-left px-3 py-2 font-medium">SĐT</th>
                    <th className="text-left px-3 py-2 font-medium">Khu vực</th>
                    <th className="text-left px-3 py-2 font-medium">Sale phụ trách</th>
                    {canManageCustomers && <th className="text-left px-3 py-2 font-medium">Thao tác</th>}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => {
                    const meta = STATUS_META[c.worst.status];
                    return (
                      <tr key={c.id} className="border-t border-gray-100 hover:bg-gray-50 align-top">
                        <td className="px-3 py-2">
                          <span className={`text-xs px-2 py-1 rounded-md font-medium ${meta.bg} ${meta.text}`}>{meta.label}</span>
                        </td>
                        <td className="px-3 py-2">
                          <button onClick={() => setDetailId(c.id)} className="font-medium text-gray-900 hover:underline">{c.name}</button>
                          {c.maKH && <span className="block text-xs text-gray-400">{c.maKH}</span>}
                        </td>
                        <td className="px-3 py-2"><TierBadge hang={c.hang} /></td>
                        <td className="px-3 py-2 text-gray-600">{c.phone}</td>
                        <td className="px-3 py-2 text-gray-600">{c.area}</td>
                        <td className="px-3 py-2">
                          {canReassignSale ? (
                            <select value={c.saleId} onChange={(e) => reassignSale(c.id, e.target.value)}
                              className="border border-gray-200 rounded-md text-xs px-1.5 py-1">
                              {salesList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                          ) : (
                            <span className="text-xs text-gray-600">{salesList.find((s) => s.id === c.saleId)?.name}</span>
                          )}
                        </td>
                        {canManageCustomers && (
                          <td className="px-3 py-2">
                            <div className="flex gap-2">
                              <button onClick={() => { setEditing(c); setShowForm(true); }} className="text-gray-400 hover:text-gray-700"><Pencil size={15} /></button>
                              <button onClick={() => deleteCustomer(c.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                  {filtered.length === 0 && (
                    <tr><td colSpan={canManageCustomers ? 7 : 6} className="text-center text-gray-400 py-6 text-sm">Không tìm thấy khách hàng phù hợp.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {page === "device" && canManageDevices && (
          <DeviceManager
            devices={deviceCatalog} onAddDevice={addDevice} onRenameDevice={renameDevice} onDeleteDevice={deleteDevice}
            onExportDevices={exportDevices} onImportDevices={importDevices}
            parts={partsCatalog} onAddPart={addPart} onRenamePart={renamePart} onDeletePart={deletePart}
            onExportParts={exportParts} onImportParts={importParts}
            machines={machineCatalog} onAddMachine={addMachine} onRenameMachine={renameMachine} onDeleteMachine={deleteMachine}
            onExportMachines={exportMachines} onImportMachines={importMachines}
          />
        )}

        {page === "dispatch" && (
          <>
            <h1 className="text-lg font-medium text-gray-900 mb-1">Điều phối kỹ thuật</h1>
            <p className="text-sm text-gray-500 mb-3">Sale chốt lịch → chuyển kỹ thuật → kỹ thuật thực hiện → hoàn thành</p>
            <DateRangeFilter label="Lọc theo ngày hẹn:" from={dispatchFrom} to={dispatchTo} setFrom={setDispatchFrom} setTo={setDispatchTo} />
            <div className="grid grid-cols-4 gap-3">
              {DISPATCH_STAGES.map((stage, idx) => (
                <div key={stage.key} className="bg-gray-50 rounded-lg p-2 min-h-[200px]">
                  <p className="text-xs font-medium text-gray-500 mb-2 px-1">{stage.label}</p>
                  <div className="flex flex-col gap-2">
                    {filteredDispatchOrders.filter((o) => o.trangThai === stage.key).map((o) => {
                      const cust = findCustomer(o.customerId);
                      const machine = findMachine(o.customerId, o.machineId);
                      const nextStage = DISPATCH_STAGES[idx + 1];
                      const canAdvance = canAdvanceOrder(o);
                      const canDelete = canDeleteOrder(o, stage.key);
                      return (
                        <div key={o.id} className="bg-white border border-gray-200 rounded-lg p-2.5">
                          <div className="flex justify-between items-start gap-1">
                            <p className="text-sm font-medium">{cust?.name}</p>
                            {canDelete && (
                              <button onClick={() => deleteDispatchOrder(o.id)} className="text-gray-300 hover:text-red-600 shrink-0"><Trash2 size={14} /></button>
                            )}
                          </div>
                          <p className="text-xs text-gray-500">{machine?.tenMay} · hẹn {o.ngayHen}</p>
                          <p className="text-xs text-gray-400 mt-0.5">Sale điều phối: {salesList.find((s) => s.id === o.saleId)?.name || cust?.name && (salesList.find((s) => s.id === cust.saleId)?.name || "—") || "—"}</p>
                          {canAssignTech ? (
                            <select value={o.kyThuatId} onChange={(e) => assignTech(o.id, e.target.value)}
                              className="w-full mt-1.5 border border-gray-200 rounded-md text-xs px-1.5 py-1">
                              {techList.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
                            </select>
                          ) : (
                            <p className="text-xs text-gray-500 mt-1.5">KTV: {techList.find((k) => k.id === o.kyThuatId)?.name || "—"}</p>
                          )}
                          {canAdvance && nextStage && stage.key !== "dang_thuc_hien" && (
                            <button onClick={() => advanceStage(o.id, nextStage.key)}
                              className="w-full mt-1.5 text-xs border border-gray-300 rounded-md py-1 hover:bg-gray-50">
                              Chuyển sang: {nextStage.label}
                            </button>
                          )}
                          {canAdvance && stage.key === "dang_thuc_hien" && (
                            <button onClick={() => setCompletingOrder(o)}
                              className="w-full mt-1.5 text-xs bg-gray-900 text-white rounded-md py-1">
                              Hoàn thành
                            </button>
                          )}
                          {stage.key === "hoan_thanh" && o.loaiLoiThay && o.loaiLoiThay.length > 0 && (
                            <p className="text-xs text-gray-400 mt-1 truncate" title={o.loaiLoiThay.join(", ")}>Đã thay: {o.loaiLoiThay.join(", ")}</p>
                          )}
                          {stage.key === "hoan_thanh" && o.anh && (
                            <img src={o.anh} alt="Ảnh thực hiện" className="w-full h-16 object-cover rounded-md mt-1.5" />
                          )}
                          {stage.key === "hoan_thanh" && (
                            <div className="text-xs text-gray-400 mt-1">
                              {o.giamGia > 0 && (
                                <span className="line-through text-orange-400 mr-1">{((o.chiPhi || 0) + o.giamGia).toLocaleString("vi-VN")}đ</span>
                              )}
                              {o.chiPhi ? <span className={o.giamGia > 0 ? "font-medium text-gray-600" : ""}>{o.chiPhi.toLocaleString("vi-VN")} đ</span> : ""}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {filteredDispatchOrders.filter((o) => o.trangThai === stage.key).length === 0 && (
                      <p className="text-xs text-gray-300 px-1">Trống</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3">Tạo lịch mới từ trang Khách hàng, mở chi tiết khách hàng và bấm "Tạo lịch chăm sóc" trên từng máy lọc.</p>
          </>
        )}

        {page === "history" && (
          <>
            <div className="flex justify-between items-start mb-1 gap-2 flex-wrap">
              <h1 className="text-lg font-medium text-gray-900">Hóa đơn</h1>
              <ImportExportBar onExport={exportBills} onImport={() => {}} accept=".csv" />
            </div>
            <p className="text-sm text-gray-500 mb-3">Hóa đơn được tạo tự động từ mỗi lần hoàn thành điều phối kỹ thuật. Bấm một dòng để xem chi tiết.</p>
            <DateRangeFilter label="Lọc theo ngày chăm sóc:" from={historyFrom} to={historyTo} setFrom={setHistoryFrom} setTo={setHistoryTo} />

            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 flex items-center gap-1"><ClipboardList size={13} />Số hóa đơn</p>
                <p className="text-xl font-medium mt-1">{billStats.count}</p>
              </div>
              <div className="bg-gray-900 rounded-lg p-3">
                <p className="text-xs text-gray-300 flex items-center gap-1">Tổng thanh toán</p>
                <p className="text-xl font-medium mt-1 text-white">{billStats.total.toLocaleString("vi-VN")} đ</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 flex items-center gap-1">Trung bình / hóa đơn</p>
                <p className="text-xl font-medium mt-1">{billStats.avg.toLocaleString("vi-VN")} đ</p>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden mb-5">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">Ngày</th>
                    <th className="text-left px-3 py-2 font-medium">Khách hàng</th>
                    <th className="text-left px-3 py-2 font-medium">Máy</th>
                    <th className="text-left px-3 py-2 font-medium">Lõi đã thay</th>
                    <th className="text-left px-3 py-2 font-medium">Tổng thanh toán</th>
                    <th className="text-left px-3 py-2 font-medium">Sale điều phối</th>
                    <th className="text-left px-3 py-2 font-medium">Kỹ thuật viên</th>
                    <th className="text-left px-3 py-2 font-medium">Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((h) => (
                    <tr key={h.id} onClick={() => setHistoryDetail(h)} className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer">
                      <td className="px-3 py-2 text-gray-600">{h.ngay}</td>
                      <td className="px-3 py-2 text-gray-900 hover:underline">{h.customer}</td>
                      <td className="px-3 py-2 text-gray-600">{h.tenMay}</td>
                      <td className="px-3 py-2 text-gray-600">{h.loi || "—"}</td>
                      <td className="px-3 py-2 text-gray-600 whitespace-nowrap">
                        {h.giamGia > 0 && (
                          <div className="text-xs text-orange-400 line-through">{((h.chiPhi || 0) + h.giamGia).toLocaleString("vi-VN")} đ</div>
                        )}
                        <div className={h.giamGia > 0 ? "font-medium text-gray-800" : ""}>{h.chiPhi ? h.chiPhi.toLocaleString("vi-VN") + " đ" : "—"}</div>
                      </td>
                      <td className="px-3 py-2 text-gray-600">{h.saleTen || "—"}</td>
                      <td className="px-3 py-2 text-gray-600">{h.kyThuatVien || "—"}</td>
                      <td className="px-3 py-2 text-gray-600 truncate max-w-[160px]">{h.ghiChu || "—"}</td>
                    </tr>
                  ))}
                  {filteredHistory.length === 0 && (
                    <tr><td colSpan={8} className="text-center text-gray-400 py-6 text-sm">Không có hóa đơn nào trong khoảng thời gian này.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {role === "admin" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><UserCog size={14} className="text-gray-400" />Doanh số theo Sale (tính lương)</p>
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 text-gray-500">
                        <tr>
                          <th className="text-left px-3 py-2 font-medium">Sale</th>
                          <th className="text-left px-3 py-2 font-medium">Số HĐ</th>
                          <th className="text-left px-3 py-2 font-medium">Tổng thanh toán</th>
                        </tr>
                      </thead>
                      <tbody>
                        {revenueBySale.map((r) => (
                          <tr key={r.saleId} className="border-t border-gray-100">
                            <td className="px-3 py-2">
                              <button onClick={() => setSaleDetailId(r.saleId)} className="text-gray-900 hover:underline hover:text-gray-700">{r.ten}</button>
                            </td>
                            <td className="px-3 py-2 text-gray-600">{r.count}</td>
                            <td className="px-3 py-2 text-gray-600">{r.total.toLocaleString("vi-VN")} đ</td>
                          </tr>
                        ))}
                        {revenueBySale.length === 0 && (
                          <tr><td colSpan={3} className="text-center text-gray-400 py-4 text-sm">Chưa có dữ liệu.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Wrench size={14} className="text-gray-400" />Doanh số theo Kỹ thuật viên</p>
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 text-gray-500">
                        <tr>
                          <th className="text-left px-3 py-2 font-medium">Kỹ thuật viên</th>
                          <th className="text-left px-3 py-2 font-medium">Số HĐ</th>
                          <th className="text-left px-3 py-2 font-medium">Tổng thanh toán</th>
                        </tr>
                      </thead>
                      <tbody>
                        {revenueByTech.map((r) => (
                          <tr key={r.key} className="border-t border-gray-100">
                            <td className="px-3 py-2">
                              <button onClick={() => setTechDetailId(r.key)} className="text-gray-900 hover:underline hover:text-gray-700">{r.ten}</button>
                            </td>
                            <td className="px-3 py-2 text-gray-600">{r.count}</td>
                            <td className="px-3 py-2 text-gray-600">{r.total.toLocaleString("vi-VN")} đ</td>
                          </tr>
                        ))}
                        {revenueByTech.length === 0 && (
                          <tr><td colSpan={3} className="text-center text-gray-400 py-4 text-sm">Chưa có dữ liệu.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {page === "sale" && role === "admin" && (
          <SimpleListManager
            title="Quản lý Sale"
            subtitle="Thêm, đổi tên hoặc gỡ Sale. Khách hàng của Sale bị xóa sẽ tự chuyển sang Sale còn lại. Doanh số dưới đây dùng để tính lương/hoa hồng theo danh số."
            icon={UserCog}
            people={salesList}
            countLabel={{
              header: "Khách hàng phụ trách",
              value: (p) => customers.filter((c) => c.saleId === p.id).length,
            }}
            onAdd={addSale}
            onRename={renameSale}
            onDelete={deleteSale}
            onExport={exportSales}
            onImport={importSales}
            revenueMap={saleRevenueMap}
            kpiFrom={saleKpiFrom} kpiTo={saleKpiTo} setKpiFrom={setSaleKpiFrom} setKpiTo={setSaleKpiTo}
            kpiFilterId={saleKpiFilterId} setKpiFilterId={setSaleKpiFilterId}
            onSelectPerson={(p) => setSaleDetailId(p.id)}
          />
        )}

        {page === "tech" && role === "admin" && (
          <SimpleListManager
            title="Quản lý kỹ thuật viên"
            subtitle="Thêm, đổi tên hoặc gỡ kỹ thuật viên. Việc đang xử lý của người bị xóa sẽ tự chuyển sang người còn lại. Doanh số dưới đây dùng để tính lương/hoa hồng theo KPI."
            icon={Wrench}
            people={techList}
            countLabel={{
              header: "Việc đang xử lý",
              value: (p) => dispatchOrders.filter((o) => o.kyThuatId === p.id && o.trangThai !== "hoan_thanh").length,
            }}
            onAdd={addTech}
            onRename={renameTech}
            onDelete={deleteTech}
            onExport={exportTechs}
            onImport={importTechs}
            revenueMap={techRevenueMap}
            kpiFrom={techKpiFrom} kpiTo={techKpiTo} setKpiFrom={setTechKpiFrom} setKpiTo={setTechKpiTo}
            kpiFilterId={techKpiFilterId} setKpiFilterId={setTechKpiFilterId}
            onSelectPerson={(p) => setTechDetailId(p.id)}
          />
        )}
      </div>

      {showForm && <CustomerForm initial={editing} onSave={saveCustomer} onClose={() => { setShowForm(false); setEditing(null); }} salesList={salesList} machineCatalog={machineCatalog} />}
      {detailCustomer && (
        <DetailPanel customer={detailCustomer} onClose={() => setDetailId(null)}
          onAddMay={addMay} onDeleteMay={deleteMay} onRequestDispatch={requestDispatch} machineCatalog={machineCatalog}
          canManageLoi={canManageLoi} canRequestDispatch={canRequestDispatch} salesList={salesList}
          onOpenHistoryDetail={setHistoryDetail} />
      )}
      {creatingDispatchFor && (
        <CreateDispatchForm target={creatingDispatchFor} techList={techList} salesList={salesList}
          defaultSaleId={role === "sale" ? currentSaleId : findCustomer(creatingDispatchFor.customerId)?.saleId}
          canChooseSale={role === "admin"}
          onClose={() => setCreatingDispatchFor(null)} onConfirm={confirmCreateDispatch} />
      )}
      {completingOrder && (
        <CompleteDispatchForm order={completingOrder} machine={findMachine(completingOrder.customerId, completingOrder.machineId)}
          deviceCatalog={deviceCatalog} onClose={() => setCompletingOrder(null)} onComplete={completeOrder} techList={techList} partsCatalog={partsCatalog} />
      )}
      {selectedSale && (
        <PersonDetailModal
          person={selectedSale}
          icon={UserCog}
          roleLabel="Sale"
          extraStat={{ label: "Khách hàng phụ trách", value: customers.filter((c) => c.saleId === selectedSale.id).length }}
          history={selectedSaleHistory}
          onClose={() => setSaleDetailId(null)}
          onOpenHistoryDetail={setHistoryDetail}
        />
      )}
      {selectedTech && (
        <PersonDetailModal
          person={selectedTech}
          icon={Wrench}
          roleLabel="kỹ thuật viên"
          extraStat={{ label: "Việc đang xử lý", value: dispatchOrders.filter((o) => o.kyThuatId === selectedTech.id && o.trangThai !== "hoan_thanh").length }}
          history={selectedTechHistory}
          onClose={() => setTechDetailId(null)}
          onOpenHistoryDetail={setHistoryDetail}
        />
      )}
      {historyDetail && <HistoryDetailModal record={historyDetail} onClose={() => setHistoryDetail(null)} />}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<AdminCRM />);