import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Search,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  KeyRound,
  Settings,
  RotateCcw,
  BookOpen,
  PackagePlus,
  UserSearch,
  Headset,
  ClipboardCheck,
  Send,
  Plus,
  X,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  MapPin,
  Palette,
  Tag,
  Layers,
  GitMerge,
  Cpu,
  Network,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  Clock,
  Check,
  MessageSquare,
  SlidersHorizontal,
  UserPlus,
  FileCheck2,
  Inbox,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Wifi,
  WifiOff,
  RefreshCw,
  Info
} from 'lucide-react';

// ============================================================================
// 1. HẰNG SỐ LƯU TRỮ, DỮ LIỆU MẪU (SEED DATA) & TRI THỨC NGỮ NGHĨA TỔNG QUÁT
// ============================================================================

const STORAGE_KEYS = {
  API_CONFIG: 'smart_lf_api_config_v2',
  ITEMS: 'smart_lf_items_v2',
  CASES: 'smart_lf_cases_v2',
  HANDOVERS: 'smart_lf_handovers_v2',
};

const DEFAULT_API_CONFIG = {
  provider: 'gemini', // 'gemini' | 'openai'
  apiKey: '',
  geminiModel: 'gemini-2.5-flash',
  openaiModel: 'gpt-4o-mini',
  openaiBaseUrl: 'https://api.openai.com/v1/chat/completions',
  useApiWhenAvailable: true,
  lastVerifiedOk: false,
};

const SEED_ITEMS = [
  {
    id: 'ITEM-01',
    item_name: 'Bình nước',
    category: 'Đồ cá nhân',
    color: 'Xanh dương',
    location: 'Phòng đọc',
    related_locations: ['Thư viện', 'Phòng đọc', 'Khu tự học'],
    distinctive_features: 'Có một vết xước dài gần nắp bình',
    feature_dimension: 'Tình trạng bề mặt',
    status: 'IN_STORAGE',
    created_at: '08:15 - Hôm nay',
  },
  {
    id: 'ITEM-02',
    item_name: 'Bình nước',
    category: 'Đồ cá nhân',
    color: 'Xanh dương',
    location: 'Gần sân thể thao',
    related_locations: ['Sân thể thao', 'Sân bóng', 'Nhà thi đấu'],
    distinctive_features: 'Có dây đeo vải gắn ở thân bình',
    feature_dimension: 'Phụ kiện đi kèm',
    status: 'IN_STORAGE',
    created_at: '08:40 - Hôm nay',
  },
  {
    id: 'ITEM-03',
    item_name: 'Tai nghe Bluetooth',
    category: 'Thiết bị điện tử',
    color: 'Trắng',
    location: 'Căn tin',
    related_locations: ['Căn tin', 'Khu ăn uống', 'Sảnh B'],
    distinctive_features: 'Bọc ốp silicon hình con gấu màu nâu',
    feature_dimension: 'Phụ kiện đi kèm',
    status: 'IN_STORAGE',
    created_at: '09:05 - Hôm nay',
  },
  {
    id: 'ITEM-04',
    item_name: 'Tai nghe Bluetooth',
    category: 'Thiết bị điện tử',
    color: 'Trắng',
    location: 'Giảng đường A2',
    related_locations: ['Giảng đường A2', 'Tòa nhà A', 'Phòng học'],
    distinctive_features: 'Bản lề hộp sạc bị nứt nhẹ và dán chấm tròn xanh',
    feature_dimension: 'Tình trạng bề mặt',
    status: 'IN_STORAGE',
    created_at: '09:30 - Hôm nay',
  },
  {
    id: 'ITEM-05',
    item_name: 'Chìa khóa xe',
    category: 'Chìa khóa & Thẻ',
    color: 'Đen',
    location: 'Bãi giữ xe khu B',
    related_locations: ['Bãi giữ xe', 'Cổng phụ', 'Hành lang tòa B'],
    distinctive_features: 'Gắn móc khóa kim loại hình phi hành gia và thẻ gửi xe số 42',
    feature_dimension: 'Phụ kiện đi kèm',
    status: 'IN_STORAGE',
    created_at: '10:10 - Hôm nay',
  },
  {
    id: 'ITEM-06',
    item_name: 'Máy tính cầm tay',
    category: 'Dụng cụ học tập',
    color: 'Đen xám',
    location: 'Phòng Lab 302',
    related_locations: ['Phòng Lab', 'Phòng thực hành', 'Tầng 3 tòa C'],
    distinctive_features: 'Dòng Casio fx-580VNX, mặt lưng có dán giấy ghi tên viết tắt Minh',
    feature_dimension: 'Dấu ấn cá nhân / Nhãn hiệu',
    status: 'IN_STORAGE',
    created_at: '10:45 - Hôm nay',
  },
];

const SEED_CASES = [
  {
    id: 'CASE-01',
    student_name: 'Nguyễn Văn A',
    student_id: '25127001',
    status: 'OPEN', // OPEN | VERIFYING | WAITING_MATCH | PENDING_CONFIRM | RETURNED
    created_at: '11:00 - Hôm nay',
    messages: [],
    merged_profile: {
      item_name: '',
      category: '',
      color: '',
      suspected_locations: [],
      confirmed_features: [],
      excluded_features: [],
    },
    pending_offer: null,
    reverse_match_alert: null,
  },
];

// Đồ thị Không gian Khuôn viên trường (Campus Spatial Graph - 10 cụm không gian)
const CAMPUS_SPATIAL_GRAPH = [
  {
    clusterId: 'LIBRARY',
    clusterName: 'Cụm Thư viện & Tự học',
    nodes: ['Thư viện', 'Phòng đọc', 'Khu tự học', 'Sảnh thư viện', 'Phòng mượn sách', 'Tầng 2 thư viện'],
    keywords: ['thư viện', 'phòng đọc', 'tự học', 'mượn sách', 'đọc sách'],
  },
  {
    clusterId: 'SPORTS',
    clusterName: 'Cụm Thể thao & Vận động',
    nodes: ['Sân thể thao', 'Sân bóng', 'Nhà thi đấu', 'Sân cầu lông', 'Khán đài', 'Gần sân thể thao'],
    keywords: ['sân thể thao', 'sân bóng', 'nhà thi đấu', 'cầu lông', 'thể dục', 'sân vận động', 'khán đài', 'bóng rổ'],
  },
  {
    clusterId: 'CANTEEN',
    clusterName: 'Cụm Căn tin & Ẩm thực',
    nodes: ['Căn tin', 'Khu ăn uống', 'Quầy nước', 'Sảnh B', 'Khu bàn đá'],
    keywords: ['căn tin', 'căng tin', 'cantin', 'ăn uống', 'nhà ăn', 'quầy nước', 'sảnh b', 'cafe'],
  },
  {
    clusterId: 'LECTURE',
    clusterName: 'Cụm Giảng đường & Phòng học',
    nodes: ['Giảng đường', 'Giảng đường A2', 'Tòa nhà A', 'Phòng học', 'Giảng đường B1'],
    keywords: ['giảng đường', 'phòng học', 'tòa nhà a', 'tòa a', 'lớp học', 'a1', 'a2', 'a3', 'b1'],
  },
  {
    clusterId: 'LAB',
    clusterName: 'Cụm Phòng Lab & Thực hành',
    nodes: ['Phòng Lab', 'Phòng Lab 302', 'Phòng thực hành', 'Phòng máy tính', 'Tầng 3 tòa C'],
    keywords: ['phòng lab', 'lab', 'thực hành', 'phòng máy', 'tòa c', 'tầng 3 tòa c', '302', 'thí nghiệm'],
  },
  {
    clusterId: 'PARKING',
    clusterName: 'Cụm Bãi xe & Cổng trường',
    nodes: ['Bãi giữ xe', 'Bãi giữ xe khu B', 'Cổng trường', 'Cổng phụ', 'Hành lang tòa B', 'Tòa nhà B'],
    keywords: ['bãi giữ xe', 'bãi xe', 'nhà xe', 'hầm xe', 'cổng trường', 'cổng phụ', 'cổng chính', 'tòa b', 'hành lang tòa b', 'khu b'],
  },
  {
    clusterId: 'AUDITORIUM',
    clusterName: 'Cụm Hội trường & Sảnh chính',
    nodes: ['Hội trường', 'Sảnh chính', 'Sảnh A', 'Phòng hội thảo', 'Khu lễ tân'],
    keywords: ['hội trường', 'sảnh chính', 'sảnh a', 'lễ tân', 'hội thảo', 'sảnh lớn'],
  },
  {
    clusterId: 'CORRIDOR_WC',
    clusterName: 'Cụm Hành lang & Tiện ích chung',
    nodes: ['Hành lang', 'Nhà vệ sinh', 'Cầu thang bộ', 'Thang máy', 'Ghế chờ hành lang'],
    keywords: ['hành lang', 'nhà vệ sinh', 'wc', 'toilet', 'rửa tay', 'cầu thang', 'thang máy', 'ghế chờ'],
  },
  {
    clusterId: 'COURTYARD',
    clusterName: 'Cụm Sân trường & Khuôn viên ngoài trời',
    nodes: ['Sân trường', 'Ghế đá sân trường', 'Công viên nội khu', 'Hồ nước'],
    keywords: ['sân trường', 'ghế đá', 'công viên', 'vườn trường', 'bồn cây', 'ngoài sân'],
  },
  {
    clusterId: 'ADMIN',
    clusterName: 'Cụm Hành chính & Công tác SV',
    nodes: ['Phòng Công tác SV', 'Phòng Đào tạo', 'Văn phòng khoa', 'Quầy trực'],
    keywords: ['công tác sinh viên', 'phòng đào tạo', 'văn phòng khoa', 'hành chính', 'phòng tài vụ'],
  },
];

// Từ điển Ngữ nghĩa Vật phẩm Tổng quát (kết hợp Bộ trích xuất Danh từ Mở bên dưới)
const ITEM_TAXONOMY = [
  {
    canonical: 'Bình nước',
    category: 'Đồ cá nhân',
    synonyms: ['bình nước', 'bình giữ nhiệt', 'chai nước', 'chai giữ nhiệt', 'ly giữ nhiệt', 'cốc giữ nhiệt', 'bình uống nước', 'tumbler', 'lock&lock', 'locknlock'],
  },
  {
    canonical: 'Tai nghe Bluetooth',
    category: 'Thiết bị điện tử',
    synonyms: ['tai nghe bluetooth', 'tai nghe không dây', 'tai nghe', 'airpods', 'airpod', 'earbuds', 'headphone', 'tai nghe chụp tai', 'hộp tai nghe', 'kén tai nghe'],
  },
  {
    canonical: 'Chìa khóa xe',
    category: 'Chìa khóa & Thẻ',
    synonyms: ['chìa khóa xe', 'chìa khóa', 'chùm chìa khóa', 'smartkey', 'khóa xe', 'chìa khóa phòng', 'móc chìa khóa'],
  },
  {
    canonical: 'Máy tính cầm tay',
    category: 'Dụng cụ học tập',
    synonyms: ['máy tính cầm tay', 'máy tính casio', 'casio', 'máy tính bỏ túi', 'fx-580', 'fx580', 'vinacal'],
  },
  {
    canonical: 'Ví tiền / Bóp',
    category: 'Ví & Giấy tờ',
    synonyms: ['ví da', 'ví tiền', 'ví cầm tay', 'ví ngắn', 'ví dài', 'cái ví', 'chiếc ví', 'bóp da', 'bóp tiền', 'cái bóp', 'ví thẻ', 'card holder'],
  },
  {
    canonical: 'Thẻ sinh viên / Giấy tờ',
    category: 'Chìa khóa & Thẻ',
    synonyms: ['thẻ sinh viên', 'thẻ sv', 'căn cước', 'cccd', 'cmnd', 'thẻ ngân hàng', 'thẻ atm', 'bằng lái xe', 'thẻ thư viện', 'dây đeo thẻ'],
  },
  {
    canonical: 'Điện thoại',
    category: 'Thiết bị điện tử',
    synonyms: ['điện thoại', 'iphone', 'samsung', 'smartphone', 'dế yêu', 'oppo', 'xiaomi'],
  },
  {
    canonical: 'Laptop / Máy tính bảng',
    category: 'Thiết bị điện tử',
    synonyms: ['laptop', 'macbook', 'máy tính xách tay', 'ipad', 'máy tính bảng', 'tablet', 'surface'],
  },
  {
    canonical: 'Bộ sạc / Pin dự phòng',
    category: 'Thiết bị điện tử',
    synonyms: ['sạc macbook', 'bộ sạc', 'củ sạc', 'dây sạc', 'cáp sạc', 'sạc laptop', 'sạc điện thoại', 'sạc dự phòng', 'pin dự phòng', 'adapter'],
  },
  {
    canonical: 'Chuột / Phụ kiện máy tính',
    category: 'Thiết bị điện tử',
    synonyms: ['chuột không dây', 'chuột máy tính', 'chuột logitech', 'con chuột', 'bàn phím', 'bút cảm ứng', 'apple pencil', 'usb', 'ổ cứng'],
  },
  {
    canonical: 'Ô / Dù che mưa',
    category: 'Đồ cá nhân',
    synonyms: ['ô gấp', 'cây ô', 'chiếc ô', 'cây dù', 'dù gấp', 'ô dù', 'ô che mưa', 'dù che nắng'],
  },
  {
    canonical: 'Áo khoác / Trang phục',
    category: 'Trang phục & Phụ kiện',
    synonyms: ['áo khoác', 'áo ấm', 'áo hoodie', 'áo gió', 'áo chống nắng', 'áo đồng phục', 'khăn choàng', 'mũ lưỡi trai', 'cái mũ', 'cái nón', 'nón bảo hiểm', 'mũ bảo hiểm'],
  },
  {
    canonical: 'Mắt kính',
    category: 'Đồ cá nhân',
    synonyms: ['mắt kính', 'kính cận', 'kính mát', 'kính râm', 'cặp kính', 'hộp kính', 'gọng kính'],
  },
  {
    canonical: 'Đồng hồ / Trang sức',
    category: 'Trang phục & Phụ kiện',
    synonyms: ['đồng hồ', 'apple watch', 'đồng hồ đeo tay', 'vòng tay', 'lắc tay', 'nhẫn', 'dây chuyền'],
  },
  {
    canonical: 'Balo / Túi xách',
    category: 'Balo & Túi xách',
    synonyms: ['balo', 'ba lô', 'túi xách', 'túi vải', 'túi tote', 'túi đeo chéo', 'cặp sách', 'túi chống sốc'],
  },
  {
    canonical: 'Sách / Vở / Hộp bút',
    category: 'Dụng cụ học tập',
    synonyms: ['giáo trình', 'cuốn sách', 'quyển sách', 'sổ tay', 'cuốn sổ', 'tập vở', 'hộp bút', 'bóp viết', 'cây bút', 'tài liệu', 'bìa hồ sơ'],
  },
];

// Từ điển Màu sắc Tiếng Việt (ưu tiên màu ghép trước, màu đơn sau)
const COLOR_DICTIONARY = [
  { canonical: 'Xanh dương', root: 'xanh_duong', terms: ['xanh dương', 'xanh nước biển', 'xanh da trời', 'xanh biển', 'xanh lam', 'xanh navy', 'xanh đậm'] },
  { canonical: 'Xanh lá', root: 'xanh_la', terms: ['xanh lá', 'xanh lục', 'xanh rêu', 'xanh mint', 'xanh bạc hà', 'xanh ngọc'] },
  { canonical: 'Xanh', root: 'xanh_chung', terms: ['màu xanh', 'xanh'] },
  { canonical: 'Đen xám', root: 'den_xam', terms: ['đen xám', 'xám đen', 'xám không gian', 'space gray'] },
  { canonical: 'Đen', root: 'den', terms: ['màu đen', 'đen tuyền', 'đen nhám', 'đen'] },
  { canonical: 'Trắng', root: 'trang', terms: ['trắng sữa', 'trắng ngà', 'trắng tinh', 'màu trắng', 'trắng'] },
  { canonical: 'Xám / Bạc', root: 'xam_bac', terms: ['màu xám', 'màu ghi', 'xám bạc', 'màu bạc', 'bạc', 'xám', 'ghi'] },
  { canonical: 'Nâu', root: 'nau', terms: ['nâu bò', 'nâu da', 'nâu đất', 'nâu đậm', 'nâu nhạt', 'màu nâu', 'nâu'] },
  { canonical: 'Đỏ', root: 'do', terms: ['đỏ đô', 'đỏ mận', 'đỏ tươi', 'màu đỏ', 'đỏ'] },
  { canonical: 'Vàng', root: 'vang', terms: ['vàng đồng', 'vàng chanh', 'vàng nghệ', 'vàng kem', 'màu vàng', 'vàng'] },
  { canonical: 'Hồng', root: 'hong', terms: ['hồng phấn', 'hồng pastel', 'hồng nhạt', 'màu hồng', 'hồng'] },
  { canonical: 'Tím', root: 'tim', terms: ['tím khoai môn', 'tím nhạt', 'màu tím', 'tím'] },
  { canonical: 'Cam', root: 'cam', terms: ['cam đất', 'màu cam', 'cam'] },
  { canonical: 'Kem / Be', root: 'kem', terms: ['màu be', 'màu kem', 'beige', 'kem'] },
  { canonical: 'Trong suốt', root: 'trong_suot', terms: ['trong suốt', 'nhựa trong'] },
];

// Nhóm từ đồng nghĩa cho đặc điểm nhận dạng để tính điểm tương đồng ngữ nghĩa chính xác
const FEATURE_SYNONYM_MAP = [
  ['xước', 'trầy', 'trầy xước', 'vết xước', 'xước dài'],
  ['nứt', 'rạn', 'mẻ', 'vỡ nhẹ', 'nứt nhẹ'],
  ['móp', 'lõm', 'biến dạng'],
  ['dây đeo', 'quai đeo', 'dây vải', 'dây treo', 'quai xách', 'dây dù'],
  ['móc khóa', 'móc treo', 'charm', 'móc kim loại'],
  ['ốp', 'vỏ bọc', 'bao silicon', 'ốp silicon', 'case', 'bọc'],
  ['gấu', 'con gấu', 'hình gấu', 'gấu nâu'],
  ['phi hành gia', 'nhà du hành'],
  ['dán', 'sticker', 'hình dán', 'tem', 'nhãn dán', 'chấm tròn', 'dán giấy'],
  ['ghi tên', 'viết tên', 'khắc tên', 'chữ viết tắt', 'tên viết tắt'],
  ['nắp', 'nắp bình', 'miệng bình', 'cổ bình'],
  ['thân', 'thân bình', 'vỏ bình'],
  ['bản lề', 'nắp hộp', 'hộp sạc'],
];

const FEATURE_DIMENSIONS = [
  'Phụ kiện đi kèm',
  'Tình trạng bề mặt',
  'Dấu ấn cá nhân / Nhãn hiệu',
  'Kích cỡ / Kiểu dáng',
];

// Ví dụ nhập nhanh ở Tab 1 (Người nhặt)
const FINDER_QUICK_EXAMPLES = [
  {
    label: 'Ví da nâu ở tòa B',
    text: 'Mình vừa nhặt được một chiếc ví da màu nâu ở hành lang tòa B, bên trong ngăn chính có kẹp thẻ tập gym và bên ngoài gắn charm cỏ 4 lá bằng đồng.',
  },
  {
    label: 'Ô gấp đen ở sảnh thư viện',
    text: 'Nhặt được một cây ô gấp màu đen ở sảnh thư viện, phần cán cầm nhựa bị trầy nhẹ và có buộc một sợi dây dù màu đỏ.',
  },
  {
    label: 'Sạc Macbook trắng ở khu tự học',
    text: 'Có bạn nào để quên bộ sạc Macbook màu trắng ở khu tự học thư viện, trên củ sạc có dán sticker hình mèo máy Doraemon và quấn dây bảo vệ màu xám.',
  },
  {
    label: 'Mắt kính bạc ở giảng đường A2',
    text: 'Nhặt được cặp kính cận màu bạc tại giảng đường A2, đựng trong hộp vải jean xanh có ghi chữ viết tắt T.H ở mặt trong nắp hộp.',
  },
  {
    label: 'Bình nước xanh (Test Quét ngược)',
    text: 'Nhặt được bình nước màu xanh dương ở sân bóng, dưới đáy bình có dán tem hình khủng long màu vàng rất dễ nhận ra.',
  },
];

// Kịch bản test nhanh đa lượt ở Tab 2 (Sinh viên báo mất)
const STUDENT_QUICK_SCENARIOS = [
  {
    group: 'Kịch bản chuẩn (Bình nước đa ứng viên)',
    prompts: [
      {
        badge: 'Tin 1: Báo mất ban đầu',
        text: 'Chào thầy/cô, sáng nay em để quên một chiếc bình nước màu xanh dương ở thư viện ạ.',
      },
      {
        badge: 'Tin 2: Đính chính thêm vị trí (OR)',
        text: 'À em nhớ nhầm một chút, tiết sau em có ra gần sân thể thao nên cũng có thể làm rơi ở sân thể thao nữa ạ.',
      },
      {
        badge: 'Tin 3A: Trả lời khớp ITEM-02',
        text: 'Bình của em vỏ lành lặn không bị xước nắp đâu ạ, ở phần thân bình có gắn một dây đeo vải.',
      },
      {
        badge: 'Tin 3B: Trả lời khớp ITEM-01',
        text: 'Bình em trơn không có dây đeo gì cả, nhưng có một vết xước dài ngay gần nắp bình ạ.',
      },
      {
        badge: 'Tin 3C: Mâu thuẫn cả 2 (Hàng đợi chờ)',
        text: 'Bình em không có dây đeo cũng không bị xước nắp, dưới đáy bình có dán tem hình khủng long màu vàng ạ.',
      },
    ],
  },
  {
    group: 'Kịch bản mở rộng (Tai nghe & Ví da)',
    prompts: [
      {
        badge: 'Tai nghe trắng (Đa ứng viên)',
        text: 'Anh/chị ơi em làm rơi tai nghe Bluetooth màu trắng, chắc rơi ở căn tin hoặc lúc học trên giảng đường A2 ạ.',
      },
      {
        badge: 'Xác minh Tai nghe (Ốp gấu nâu)',
        text: 'Hộp tai nghe của em không bị nứt đâu ạ, bên ngoài có bọc ốp silicon hình con gấu màu nâu.',
      },
      {
        badge: 'Báo mất Ví da nâu (Chờ đồ mới)',
        text: 'Em đánh rơi một chiếc ví da màu nâu ở hành lang tòa B, bên ngoài có gắn charm cỏ 4 lá bằng đồng ạ.',
      },
    ],
  },
];

// Nội dung Giáo dục 4 Trụ cột Tư duy tính toán (CT Insights)
const CT_INSIGHTS = {
  decomposition: {
    id: 'decomposition',
    pillarEn: 'Decomposition',
    pillarVi: 'Phân rã vấn đề',
    color: 'indigo',
    summary: 'Chia bài toán quản lý đồ thất lạc hỗn độn thành 4 phân hệ độc lập, phối hợp nhịp nhàng qua trạng thái chuẩn hóa.',
    details: [
      {
        title: 'Phân hệ 1: Thu thập & Chuẩn hóa đầu vào (Finder Intake)',
        desc: 'Biến lời kể tự do của người nhặt thành cấu trúc dữ liệu chuẩn gồm nhóm công khai và nhóm đặc điểm ẩn.',
      },
      {
        title: 'Phân hệ 2: Hợp nhất Hồ sơ Đa lượt (Multi-turn Case Merger)',
        desc: 'Xử lý chuỗi tin nhắn rời rạc, đính chính nhiều lần của người mất thành một Hồ sơ Yêu cầu Thống nhất duy nhất.',
      },
      {
        title: 'Phân hệ 3: Đối chiếu Đa tầng & Xếp hạng (Weighted Matching Engine)',
        desc: 'Tính toán độ khớp động theo thời gian thực dựa trên Loại vật phẩm, Màu sắc, Đồ thị không gian và Đặc điểm xác minh.',
      },
      {
        title: 'Phân hệ 4: Thẩm vấn Hai chiều & Kiểm toán Bàn giao (Verification & Audit)',
        desc: 'Đặt câu hỏi mở phân tách các ứng viên trùng lặp, xác nhận ký nhận bảo mật và lưu vết biên bản chống gian lận.',
      },
    ],
    liveExample: 'Thay vì tìm kiếm thủ công trên một bảng tin chung dễ lộ thông tin, 4 Tab trên thanh điều hướng đại diện cho 4 bước xử lý tuần tự và phản hồi ngược (Reverse Match).',
  },
  pattern: {
    id: 'pattern',
    pillarEn: 'Pattern Recognition',
    pillarVi: 'Nhận diện quy luật',
    color: 'emerald',
    summary: 'Phát hiện quy luật ngôn ngữ đồng nghĩa, quy luật không gian lân cận trong khuôn viên trường và quy luật tâm lý người mất đồ.',
    details: [
      {
        title: 'Quy luật Không gian Lân cận (Campus Spatial Graph)',
        desc: 'Người mất báo quên ở "Thư viện" nhưng người nhặt ghi nhận tại "Phòng đọc" hoặc "Khu tự học" — hệ thống nhận diện chúng thuộc cùng một cụm không gian (+25 điểm).',
      },
      {
        title: 'Quy luật Bổ sung Vị trí theo Phép Hợp (Logical OR)',
        desc: 'Khi người mất nhắn "À có thể ở sân thể thao nữa", họ đang mở rộng phạm vi nghi vấn chứ không xóa bỏ khả năng đầu tiên. Hệ thống hợp nhất thành [Thư viện OR Sân thể thao].',
      },
      {
        title: 'Quy luật Phân cực Khẳng định (+) & Loại trừ (-)',
        desc: 'Câu trả lời "Không có dây đeo nhưng bị xước gần nắp" chứa đồng thời tín hiệu phạt ứng viên có dây đeo (-35đ) và thưởng ứng viên bị xước (+15đ).',
      },
      {
        title: 'Nhận diện Đa ứng viên Trùng lặp (Ambiguity Detection)',
        desc: 'Khi >= 2 vật phẩm cùng loại, cùng màu, cùng nằm trong tập vị trí nghi vấn đạt điểm cao sát nhau, hệ thống nhận diện xung đột và kích hoạt chế độ hỏi phân tách.',
      },
    ],
    liveExample: 'Ví dụ kinh điển: ITEM-01 (Phòng đọc) và ITEM-02 (Sân thể thao) cùng đạt 85% khi sinh viên khai báo [Thư viện OR Sân thể thao], hệ thống lập tức phát hiện điểm dị biệt nằm ở [Tình trạng bề mặt] vs [Phụ kiện đi kèm].',
  },
  abstraction: {
    id: 'abstraction',
    pillarEn: 'Abstraction',
    pillarVi: 'Trừu tượng hóa & Ẩn thông tin',
    color: 'amber',
    summary: 'Lược bỏ câu chữ hội thoại rườm rà thành vector thuộc tính cốt lõi và phân tách rạch ròi giữa Dữ liệu Công khai vs Dữ liệu Xác minh Ẩn.',
    details: [
      {
        title: 'Trích xuất Vector Thuộc tính Chuẩn hóa',
        desc: 'Loại bỏ các từ cảm thán ("Chào cô ạ, sáng nay em vội quá nên..."), chỉ giữ lại: { Vật phẩm, Danh mục, Màu sắc, Tập vị trí, Đặc điểm (+), Đặc điểm (-) }.',
      },
      {
        title: 'Information Hiding (Bảo mật Bất đối xứng Chống nhận vơ)',
        desc: 'Trên danh sách kho công khai (Tab 1) và thẻ đề xuất chưa xác minh (Tab 2), trường distinctive_features bị khóa hoàn toàn (🔒) để ngăn kẻ gian đọc trước rồi mạo nhận.',
      },
      {
        title: 'Trừu tượng hóa Chiều câu hỏi (Feature Dimension Abstraction)',
        desc: 'Khi tạo câu hỏi xác minh, hệ thống nâng cấp từ chi tiết cụ thể ("ốp hình con gấu nâu") lên chiều khái niệm ("Phụ kiện bảo vệ bên ngoài") để hỏi mở không lộ đáp án.',
      },
    ],
    liveExample: 'Từ chi tiết cụ thể "Gắn móc khóa phi hành gia & thẻ số 42", hệ thống trừu tượng hóa thành chiều [Phụ kiện đi kèm] để hỏi sinh viên tự mô tả.',
  },
  algorithm: {
    id: 'algorithm',
    pillarEn: 'Algorithm Design',
    pillarVi: 'Thiết kế thuật toán',
    color: 'rose',
    summary: 'Thuật toán chấm điểm trọng số động kết hợp vòng lặp tương tác hai chiều bất đối xứng với 2 điều kiện dừng chặt chẽ.',
    details: [
      {
        title: 'Hàm Điểm Trọng số Đa tầng (Dynamic Weighted Scoring)',
        desc: 'Score = Loại vật phẩm (+40) + Màu sắc (+20) + Giao tập Không gian (+25) + Khớp đặc điểm xác minh (+15) - Mâu thuẫn đặc điểm phủ định (-35), giới hạn trong [0%, 100%].',
      },
      {
        title: 'Vòng lặp Thẩm vấn Bất đối xứng (Asymmetric Two-Way Loop)',
        desc: 'Nếu Top 1 và Top 2 chênh lệch thấp (< 12 điểm) hoặc chưa xác minh đặc điểm ẩn -> Sinh câu hỏi mở không lộ đáp án -> Nhận phản hồi -> Hợp nhất hồ sơ -> Chấm điểm lại tức thời.',
      },
      {
        title: 'Điều kiện dừng 1 (Nhánh Thành công - Khớp duy nhất)',
        desc: 'Khi một ứng viên bứt phá rõ rệt nhờ khớp đặc điểm nhận dạng ẩn -> Gửi Thẻ Đề xuất Bàn giao để sinh viên ký nhận -> Chuyển trạng thái RETURNED & Ghi sổ.',
      },
      {
        title: 'Điều kiện dừng 2 (Nhánh Phủ định & Quét ngược Tự động)',
        desc: 'Khi toàn bộ ứng viên trong kho đều mâu thuẫn với mô tả của sinh viên -> Chuyển vào Hàng đợi chờ (WAITING_MATCH). Khi Tab 1 nhập món đồ mới khớp, hệ thống tự động Quét ngược và báo động ngay!',
      },
    ],
    liveExample: 'Thử nghiệm nhánh phủ định (Tin 3C: dán tem khủng long) -> Đưa vào Hàng đợi chờ -> Sang Tab 1 lưu "Bình nước xanh dán tem khủng long" để thấy cơ chế Quét ngược hoạt động tức thì!',
  },
};

// ============================================================================
// 2. HÀM TIỆN ÍCH XỬ LÝ NGÔN NGỮ TIẾNG VIỆT & SAFE JSON PARSER
// ============================================================================

function normalizeText(str = '') {
  return String(str)
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function stripViAccents(str = '') {
  return normalizeText(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

function capitalizeFirst(str = '') {
  const trimmed = String(str).trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function formatNowVi() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  return `${hh}:${mm} - ${dd}/${mo}/${now.getFullYear()}`;
}

/**
 * Bóc tách JSON an toàn từ đầu ra của bất kỳ LLM nào:
 * Tự động loại bỏ ```json ... ```, văn bản dẫn nhập/kết luận thừa và bọc try/catch.
 */
export function safeParseJSON(rawInput) {
  if (!rawInput) return null;
  if (typeof rawInput === 'object') return rawInput;
  try {
    let cleaned = String(rawInput).trim();
    cleaned = cleaned.replace(/^```(?:json|JSON)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch {
      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        const sub = cleaned.slice(firstBrace, lastBrace + 1);
        return JSON.parse(sub);
      }
      const firstBracket = cleaned.indexOf('[');
      const lastBracket = cleaned.lastIndexOf(']');
      if (firstBracket !== -1 && lastBracket > firstBracket) {
        const subArr = cleaned.slice(firstBracket, lastBracket + 1);
        return JSON.parse(subArr);
      }
      return null;
    }
  } catch {
    return null;
  }
}

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

// ============================================================================
// 3. BỘ XỬ LÝ NGỮ NGHĨA NỘI BỘ TỔNG QUÁT (GENERALIZED SMART LOCAL ENGINE)
//    Hỗ trợ MỌI loại đồ vật, tự suy luận không gian & tách đặc điểm (+/-)
// ============================================================================

/**
 * Nhận diện tên vật phẩm và danh mục cho BẤT KỲ món đồ nào (Từ điển + Trích xuất Danh từ mở)
 */
function extractGeneralizedItem(rawText, options = { strictReportingVerbForUnknown: false }) {
  const norm = normalizeText(rawText);
  const plain = stripViAccents(rawText);

  // Bước 1: Quét từ điển ngữ nghĩa (ưu tiên cụm từ dài nhất để "tai nghe bluetooth" thắng "tai nghe", "sạc macbook" thắng "macbook")
  let bestMatch = null;
  let bestLen = 0;

  for (const entry of ITEM_TAXONOMY) {
    for (const syn of entry.synonyms) {
      const synNorm = normalizeText(syn);
      const synPlain = stripViAccents(syn);
      const regexAccented = new RegExp(`(^|[^a-zA-ZÀ-ỹ0-9])${synNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^a-zA-ZÀ-ỹ0-9])`, 'i');
      const regexPlain = new RegExp(`(^|[^a-z0-9])${synPlain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^a-z0-9])`, 'i');

      if (regexAccented.test(norm) || (synPlain.length >= 4 && regexPlain.test(plain))) {
        if (synNorm.length > bestLen) {
          bestLen = synNorm.length;
          // Nếu người dùng nêu tên cụ thể giàu thông tin (vd: Sạc Macbook, Kính cận, Ví da), giữ tên đẹp và gắn canonical group
          const specificName =
            synNorm.includes('sạc macbook') ? 'Sạc Macbook' :
            synNorm.includes('ví da') ? 'Ví da' :
            synNorm.includes('kính cận') ? 'Kính cận' :
            synNorm.includes('ô gấp') || synNorm.includes('dù gấp') ? 'Ô gấp' :
            entry.canonical;
          bestMatch = {
            item_name: specificName,
            canonical_group: entry.canonical,
            category: entry.category,
          };
        }
      }
    }
  }

  if (bestMatch) return bestMatch;

  // Bước 2: Bộ trích xuất Danh từ Mở (Open-Vocabulary Noun Phrase Extractor)
  // Bắt mọi món đồ tự do sau các động từ nhặt/mất/quên/rơi/tìm hoặc loại từ tiếng Việt
  const openPatterns = [
    /(?:nhặt được|tìm thấy|thấy rơi|ai để quên|bỏ quên|để quên|làm mất|đánh rơi|làm rơi|thất lạc|báo mất|tìm lại|mất|rơi|quên)\s+(?:một\s+|1\s+)?(?:chiếc|cái|bộ|đôi|cuốn|quyển|cây|hộp|túi|bình|chai|cặp|chùm|thẻ|tờ|máy|cục|ống|khăn|vợt|đàn)?\s*([a-zA-ZÀ-ỹ0-9\s\-]{2,40})/i,
  ];

  if (!options.strictReportingVerbForUnknown) {
    openPatterns.push(
      /^(?:một\s+|1\s+)?(?:chiếc|cái|bộ|đôi|cuốn|quyển|cây|hộp|túi|bình|chai|cặp|chùm|cây|máy)\s+([a-zA-ZÀ-ỹ0-9\s\-]{2,35})/i
    );
  }

  for (const pat of openPatterns) {
    const m = rawText.match(pat);
    if (m && m[1]) {
      let candidate = m[1].trim();
      // Cắt bỏ mệnh đề màu sắc, vị trí, đặc điểm phía sau danh từ đồ vật
      candidate = candidate
        .split(/\s+(?:màu|ở|tại|gần|khu|trong|ngoài|trên|dưới|bên|có|bị|dán|gắn|bọc|đựng|kèm|hiệu|dòng|với|lúc|sáng|chiều|tối|hôm|ạ|nhé|nha)(?=\s|$|[,.;!?])/i)[0]
        .replace(/[,.;!?]+.*$/, '')
        .trim();

      // Loại bỏ các đại từ hoặc từ không phải đồ vật
      const stopStarts = ['em', 'mình', 'tôi', 'bạn', 'chút', 'nhầm', 'thêm', 'rằng', 'là', 'của'];
      const firstWord = normalizeText(candidate).split(' ')[0];
      if (candidate.length >= 2 && !stopStarts.includes(firstWord)) {
        const inferredCat = inferCategoryFromFreeNoun(candidate);
        return {
          item_name: capitalizeFirst(candidate),
          canonical_group: capitalizeFirst(candidate),
          category: inferredCat,
        };
      }
    }
  }

  return null;
}

function inferCategoryFromFreeNoun(noun = '') {
  const n = normalizeText(noun);
  if (/(máy|điện|pin|sạc|cáp|loa|mic|cam|ảnh|đèn|quạt|đồng hồ điện tử)/.test(n)) return 'Thiết bị điện tử';
  if (/(bút|thước|compa|vở|sách|tập|tài liệu|giáo trình|màu vẽ|cọ)/.test(n)) return 'Dụng cụ học tập';
  if (/(áo|quần|giày|dép|mũ|nón|khăn|găng|tất)/.test(n)) return 'Trang phục & Phụ kiện';
  if (/(thẻ|chìa|khóa|vé|giấy|hộ chiếu|bằng)/.test(n)) return 'Chìa khóa & Thẻ';
  if (/(túi|balo|cặp|vali|ví|bóp)/.test(n)) return 'Balo & Túi xách';
  if (/(vợt|bóng|cầu|giày thể thao|đàn|sáo)/.test(n)) return 'Thể thao & Giải trí';
  return 'Đồ cá nhân';
}

/**
 * Nhận diện màu sắc tổng quát (Từ điển màu kép/đơn + Regex mở sau chữ "màu ...")
 */
function extractGeneralizedColor(rawText) {
  const norm = normalizeText(rawText);

  // Ưu tiên màu đứng ngay sau từ "màu ..." trước để tránh bắt nhầm tên riêng hoặc chi tiết phụ
  const explicitColorMatch = norm.match(/màu\s+([a-zà-ỹ]+(?:\s+[a-zà-ỹ]+)?)/i);
  if (explicitColorMatch && explicitColorMatch[1]) {
    const phrase = explicitColorMatch[1].trim();
    for (const c of COLOR_DICTIONARY) {
      for (const term of c.terms) {
        if (phrase.startsWith(term) || term === phrase) {
          return c.canonical;
        }
      }
    }
    // Màu tự do ngoài từ điển (ví dụ: "màu rêu nhạt", "màu bạc hà")
    const cleanedCustom = phrase
      .split(/\s+(?:ở|tại|gần|có|bị|dán|gắn|khu|trong|ạ|nhé|và|nhưng)(?=\s|$|[,.;!?])/i)[0]
      .trim();
    if (cleanedCustom && cleanedCustom.length >= 2 && cleanedCustom.length <= 20) {
      return capitalizeFirst(cleanedCustom);
    }
  }

  // Quét từ điển màu trong câu (chỉ quét phần mô tả chính trước các mệnh đề phụ kiện nếu có nhiều màu)
  const primaryClause = norm.split(/,|nhưng|bên trong|bên ngoài|dán|gắn|bọc|móc/)[0] || norm;
  for (const c of COLOR_DICTIONARY) {
    for (const term of c.terms) {
      const reg = new RegExp(`(^|[^a-zà-ỹ])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^a-zà-ỹ])`, 'i');
      if (reg.test(primaryClause)) {
        return c.canonical;
      }
    }
  }

  for (const c of COLOR_DICTIONARY) {
    for (const term of c.terms) {
      const reg = new RegExp(`(^|[^a-zà-ỹ])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^a-zà-ỹ])`, 'i');
      if (reg.test(norm)) {
        return c.canonical;
      }
    }
  }

  return '';
}

/**
 * Nhận diện vị trí và suy luận cụm địa điểm lân cận từ Campus Spatial Graph
 */
function extractLocationsAndCluster(rawText) {
  const norm = normalizeText(rawText);
  const plain = stripViAccents(rawText);
  const foundLocations = [];
  const matchedClusters = new Set();

  // 1. Bắt các địa điểm cụ thể có số phòng / tòa nhà (VD: Giảng đường A2, Phòng Lab 302, Hành lang tòa B, Bãi giữ xe khu B)
  const specificPlacePatterns = [
    /(?:giảng đường\s+[a-z0-9]+)(?![a-zà-ỹ0-9])/gi,
    /(?:phòng\s+lab(?:\s+[a-z0-9]+)?)(?![a-zà-ỹ0-9])/gi,
    /(?:phòng\s+(?:đọc|học|thực hành|máy|hội thảo)(?:\s+[a-z0-9]+)?)(?![a-zà-ỹ0-9])/gi,
    /(?:bãi\s+(?:giữ\s+)?xe(?:\s+khu\s+[a-z0-9]+)?)(?![a-zà-ỹ0-9])/gi,
    /(?:hành\s+lang(?:\s+tòa\s+[a-z0-9]+)?)(?![a-zà-ỹ0-9])/gi,
    /(?:sảnh\s+(?:thư viện|hội trường|chính|[a-z0-9]))(?![a-zà-ỹ0-9])/gi,
    /(?:khu\s+(?:tự học|ăn uống|[a-z0-9]))(?![a-zà-ỹ0-9])/gi,
    /(?:gần\s+sân\s+thể\s+thao)(?![a-zà-ỹ0-9])/gi,
    /(?:tầng\s+\d+(?:\s+tòa\s+[a-z0-9]+)?)(?![a-zà-ỹ0-9])/gi,
    /(?:tòa(?:\s+nhà)?\s+[a-z0-9]+)(?![a-zà-ỹ0-9])/gi,
  ];

  for (const pat of specificPlacePatterns) {
    const matches = rawText.match(pat);
    if (matches) {
      for (const m of matches) {
        const cleanLoc = capitalizeLocation(m.trim());
        if (!foundLocations.some((x) => normalizeText(x) === normalizeText(cleanLoc))) {
          foundLocations.push(cleanLoc);
        }
      }
    }
  }

  // 2. Đối sánh với Campus Spatial Graph
  for (const cluster of CAMPUS_SPATIAL_GRAPH) {
    for (const kw of cluster.keywords) {
      const kwNorm = normalizeText(kw);
      const kwPlain = stripViAccents(kw);
      if (norm.includes(kwNorm) || (kwPlain.length >= 5 && plain.includes(kwPlain))) {
        matchedClusters.add(cluster.clusterId);
        // Tìm node khớp nhất trong cluster nếu chưa có vị trí cụ thể thuộc cụm đó
        const matchingNode =
          cluster.nodes.find((n) => norm.includes(normalizeText(n))) || cluster.nodes[0];
        const overlapsExisting = foundLocations.some((loc) => {
          const lNorm = normalizeText(loc);
          const nNorm = normalizeText(matchingNode);
          return lNorm.includes(nNorm) || nNorm.includes(lNorm);
        });
        if (!overlapsExisting) {
          foundLocations.push(matchingNode);
        }
      }
    }
  }

  // 3. Bắt địa điểm tự do sau giới từ chỉ nơi chốn ("ở ...", "tại ...", "gần ...", "ngoài ...") nếu chưa bắt được
  if (foundLocations.length === 0) {
    const locPrep = rawText.match(/(?:ở|tại|gần|khu vực|trong|ngoài)\s+([^,.;!?]+?)(?=\s+(?:có|bị|dán|gắn|bọc|bên trong|mặt|phần|ạ|nhé|nha)|[,.;!?]|$)/i);
    if (locPrep && locPrep[1]) {
      const candidateLoc = locPrep[1]
        .replace(/^(?:chỗ|khu|phía)\s+/i, '')
        .trim();
      const isObjectAnatomy =
        /^(?:phần|mặt|bên|vỏ|cạnh|cán|củ|quai|thân|nắp|đáy|bản lề|ngăn|góc|đầu|đuôi)\b/i.test(
          stripViAccents(candidateLoc)
        ) || /(?:thân bình|nắp bình|đáy bình|mặt lưng|hộp sạc|ngăn chính)/i.test(candidateLoc);
      if (candidateLoc.length >= 3 && candidateLoc.length <= 40 && !isObjectAnatomy) {
        foundLocations.push(capitalizeLocation(candidateLoc));
      }
    }
  }

  const primaryLocation = foundLocations[0] || 'Khuôn viên trường';

  // Tạo tập related_locations (3-4 địa điểm cùng cụm không gian dễ nhầm lẫn)
  const relatedSet = new Set();
  if (primaryLocation && primaryLocation !== 'Khuôn viên trường') {
    relatedSet.add(primaryLocation);
  }

  for (const cid of matchedClusters) {
    const cluster = CAMPUS_SPATIAL_GRAPH.find((c) => c.clusterId === cid);
    if (cluster) {
      for (const node of cluster.nodes) {
        if (relatedSet.size < 4) relatedSet.add(node);
      }
    }
  }

  if (relatedSet.size < 3) {
    // Nếu địa điểm hoàn toàn tự do, suy luận các vùng lân cận hợp lý
    const fallbackNodes = ['Hành lang khu vực', 'Sảnh tòa nhà', 'Ghế chờ khu vực'];
    for (const fn of fallbackNodes) {
      if (relatedSet.size < 3) relatedSet.add(fn);
    }
  }

  const clusterLabel =
    matchedClusters.size > 0
      ? CAMPUS_SPATIAL_GRAPH.find((c) => c.clusterId === Array.from(matchedClusters)[0])?.clusterName
      : 'Khu vực chung trong trường';

  return {
    primaryLocation,
    allExtractedLocations: foundLocations,
    relatedLocations: Array.from(relatedSet).slice(0, 4),
    clusterLabel,
  };
}

function capitalizeLocation(loc = '') {
  const s = loc.trim();
  if (!s) return '';
  return s
    .split(' ')
    .map((w, idx) => {
      if (/^[a-z]\d+$/i.test(w) || /^[a-z]$/i.test(w)) return w.toUpperCase();
      if (w.toLowerCase() === 'lab') return 'Lab';
      if (idx === 0) return capitalizeFirst(w);
      return w;
    })
    .join(' ');
}

/**
 * Phân loại chiều đặc điểm (feature_dimension) cho câu hỏi mở
 */
function classifyFeatureDimension(featureText = '') {
  const norm = normalizeText(featureText);
  if (/(dây đeo|móc khóa|móc treo|ốp|silicon|bao|vỏ bọc|charm|thẻ gửi xe|thẻ đính kèm|phụ kiện|quấn dây|buộc dây|hộp vải|túi đựng)/.test(norm)) {
    return 'Phụ kiện đi kèm';
  }
  if (/(xước|trầy|nứt|móp|lõm|rách|bong|cũ|vết|bản lề|chấm tròn|dán sticker|tem|hình dán)/.test(norm)) {
    return 'Tình trạng bề mặt';
  }
  if (/(hiệu|dòng|casio|fx-|ghi tên|viết tên|khắc|chữ viết tắt|bên trong|ngăn|thẻ sinh viên|thẻ tập|nhãn hiệu)/.test(norm)) {
    return 'Dấu ấn cá nhân / Nhãn hiệu';
  }
  if (/(cỡ|size|dung tích|ml|lít|nhỏ|lớn|mini|gấp gọn|cổ cao)/.test(norm)) {
    return 'Kích cỡ / Kiểu dáng';
  }
  return 'Tình trạng bề mặt';
}

/**
 * Bóc tách đặc điểm nhận dạng ẩn từ mô tả của Người nhặt (Tab 1)
 */
function extractDistinctiveFeaturesForFinder(rawText, itemName = '') {
  const cleaned = String(rawText).trim();
  if (!cleaned) {
    return {
      distinctive_features: 'Chưa ghi nhận đặc điểm riêng nổi bật',
      feature_dimension: 'Tình trạng bề mặt',
    };
  }

  // Tách theo dấu phẩy/chấm hoặc các từ khóa mở đầu mệnh đề đặc điểm
  const featureClauseRegex =
    /(?:,\s*|\.\s*|\bnhưng\s+|\bvới\s+đặc\s+điểm\s+|\bđặc\s+điểm\s*:?\s*)(.*)|(\b(?:trên|dưới|ở\s+(?:thân|nắp|đáy|mặt|phần|cán|củ|bản lề)|bên\s+trong|bên\s+ngoài|mặt\s+lưng|mặt\s+trước|phần\s+\w+|có\s+(?:một|1|vết|dây|móc|dán|gắn|bọc|ghi|khắc|kẹp)|bị\s+\w+|dán\s+\w+|gắn\s+\w+|bọc\s+\w+|đựng\s+trong|hiệu\s+\w+|dòng\s+\w+)[^.!?]*)/i;

  const match = cleaned.match(featureClauseRegex);
  let extracted = '';

  if (match) {
    extracted = (match[1] || match[2] || '').trim();
  }

  // Nếu phần sau dấu phẩy vẫn chứa vị trí ở đầu, lọc bỏ cụm vị trí đầu câu
  if (!extracted) {
    const parts = cleaned.split(/[,.;]/).map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      extracted = parts.slice(1).join(', ');
    }
  }

  extracted = extracted
    .replace(/\s+(?:ạ|nhé|nha|nhỉ)\s*$/i, '')
    .replace(/^[,\-\s]+/, '')
    .trim();

  if (!extracted || normalizeText(extracted) === normalizeText(itemName)) {
    extracted = 'Không có phụ kiện rời, bề mặt tiêu chuẩn cần đối chiếu trực tiếp';
  } else {
    extracted = capitalizeFirst(extracted);
  }

  return {
    distinctive_features: extracted,
    feature_dimension: classifyFeatureDimension(extracted),
  };
}

/**
 * Bộ phân tích đầu vào Người nhặt Nội bộ (Fallback hoàn chỉnh cho Tab 1)
 */
function localParseFinderInput(rawText) {
  const itemInfo = extractGeneralizedItem(rawText, { strictReportingVerbForUnknown: false }) || {
    item_name: 'Vật phẩm thất lạc',
    canonical_group: 'Vật phẩm thất lạc',
    category: 'Đồ cá nhân',
  };
  const color = extractGeneralizedColor(rawText) || 'Chưa rõ màu';
  const locInfo = extractLocationsAndCluster(rawText);
  const featInfo = extractDistinctiveFeaturesForFinder(rawText, itemInfo.item_name);

  return {
    item_name: itemInfo.item_name,
    category: itemInfo.category,
    color,
    location: locInfo.primaryLocation,
    related_locations: locInfo.relatedLocations,
    distinctive_features: featInfo.distinctive_features,
    feature_dimension: featInfo.feature_dimension,
    _engine: 'local',
  };
}

/**
 * Tách các mệnh đề khẳng định (+) và phủ định (-) trong lời khai của Sinh viên (Tab 2)
 */
function extractStudentFeaturesFromMessage(msgText, knownItemName = '') {
  const confirmed = [];
  const excluded = [];

  // Chia câu thành các mệnh đề nhỏ theo dấu câu và liên từ đối lập/liệt kê
  const subClauses = String(msgText)
    .split(/[,.;!?]+|\s+(?:nhưng|mà|còn|tuy nhiên)\s+/i)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);

  for (const clause of subClauses) {
    const norm = normalizeText(clause);

    // Bỏ qua các mệnh đề thuần túy chào hỏi hoặc chỉ khai báo rơi đồ/địa điểm đơn thuần mà không mô tả đặc điểm
    const isPureLocationCorrection =
      /(nhớ nhầm|tiết sau|lúc nãy|sáng nay|chiều nay)/.test(norm) &&
      !/(xước|trầy|nứt|dây|móc|ốp|dán|tem|hình|tên|khắc|không có|không bị)/.test(norm);

    // 1. Kiểm tra mệnh đề phủ định (VD: "không có dây đeo cũng không bị xước nắp", "trơn không có phụ kiện gì")
    const negationRegex =
      /(?:không\s+(?:hề\s+)?(?:có|bị|dán|gắn|bọc|kèm|đeo|phải)|chưa\s+từng\s+(?:bị|có)|chẳng\s+có|ko\s+(?:có|bị)|cũng\s+không\s+(?:có|bị)?|trơn\s+không(?:\s+có)?)\s+([^,.;!?]+)/gi;

    let hasNegationInClause = false;
    let negMatch;
    while ((negMatch = negationRegex.exec(clause)) !== null) {
      hasNegationInClause = true;
      // Hỗ trợ tách kép với "cũng không" hoặc "hay" / "hoặc" trong vế phủ định
      const rawNegTarget = negMatch[1];
      const splitTargets = rawNegTarget
        .split(/\s+(?:cũng không(?:\s+có|\s+bị)?|hay|hoặc|và\s+không)\s+/i)
        .map((t) =>
          t
            .replace(/(?:^|\s+)(?:gì\s+cả|gì\s+hết|đâu\s*ạ?|hết\s*ạ?|thôi\s*ạ?|ạ|nhé|nha|nào\s+cả|nào)(?=\s|$)/gi, '')
            .trim()
        )
        .filter((t) => t.length >= 2 && !/^(phụ kiện|đặc điểm)$/i.test(t));

      for (const target of splitTargets) {
        if (!excluded.some((e) => normalizeText(e) === normalizeText(target))) {
          excluded.push(target);
        }
      }
    }

    if (hasNegationInClause || isPureLocationCorrection) continue;

    // 2. Kiểm tra mệnh đề đặc điểm khẳng định (+)
    const featureIndicator =
      /(?:^|\s)(có\s+(?:một|1|gắn|dán|bọc|buộc|kẹp|ghi|khắc|dây|vết|móc|ốp|tem|hình|chữ|số)|gắn\s+|dán\s+|bọc\s+|ốp\s+|móc\s+khóa|dây\s+đeo|vết\s+xước|bị\s+(?:xước|trầy|nứt|móp|rách|mẻ)|hình\s+|hiệu\s+|dòng\s+|casio|mặt\s+lưng|dưới\s+đáy|gần\s+nắp|thân\s+bình|bản\s+lề|bên\s+trong|bên\s+ngoài|ghi\s+tên|viết\s+tắt|charm)/i;

    // Tránh nhầm câu khai báo mất đồ ban đầu ("em để quên một chiếc bình nước màu xanh ở thư viện") thành đặc điểm riêng
    const isInitialLostStatementOnly =
      /(?:^|\s)(để quên|làm mất|đánh rơi|làm rơi|báo mất)(?=\s|$)/i.test(norm) &&
      !/(xước|trầy|nứt|móp|dây đeo|móc khóa|ốp|silicon|dán|tem|sticker|charm|ghi tên|viết tắt|bên trong|bên ngoài|gần nắp|dưới đáy)/i.test(norm);

    if (featureIndicator.test(clause) && !isInitialLostStatementOnly) {
      let cleanFeat = clause
        .replace(/^(?:bình|tai nghe|hộp tai nghe|ví|chìa khóa|máy tính|đồ)\s+(?:của\s+)?(?:em|mình|tôi)?\s*/i, '')
        .replace(/\s+(?:thôi\s*ạ?|đâu\s*ạ?|ạ|nhé|nha)\s*$/i, '')
        .trim();

      if (cleanFeat.length >= 4 && normalizeText(cleanFeat) !== normalizeText(knownItemName)) {
        confirmed.push(capitalizeFirst(cleanFeat));
      }
    }
  }

  return { confirmed, excluded };
}

/**
 * Hợp nhất Đa lượt Tin nhắn của Sinh viên thành Hồ sơ Yêu cầu Thống nhất (Smart Local Merger)
 * - Giữ phép hợp (OR) cho vị trí nghi vấn
 * - Tích lũy đặc điểm khẳng định (+) và đặc điểm phủ định (-), tự xử lý đính chính nếu đổi ý
 */
function localMergeStudentMessages(messages = []) {
  const studentMsgs = messages.filter((m) => m.sender === 'student');
  if (studentMsgs.length === 0) {
    return {
      item_name: '',
      category: '',
      color: '',
      suspected_locations: [],
      confirmed_features: [],
      excluded_features: [],
      _engine: 'local',
    };
  }

  let itemName = '';
  let category = '';
  let color = '';
  const locationUnion = [];
  let confirmedFeatures = [];
  let excludedFeatures = [];

  studentMsgs.forEach((msg, index) => {
    const text = msg.text || '';

    // 1. Vật phẩm: Lượt đầu cho phép trích xuất rộng, các lượt trả lời sau chỉ đổi vật phẩm nếu có động từ báo mất rõ ràng
    const detectedItem = extractGeneralizedItem(text, {
      strictReportingVerbForUnknown: index > 0 && Boolean(itemName),
    });
    if (detectedItem) {
      if (!itemName) {
        itemName = detectedItem.item_name;
        category = detectedItem.category;
      } else if (
        /\b(để quên|làm mất|đánh rơi|báo mất|tìm)\b/i.test(text) &&
        normalizeText(detectedItem.canonical_group) !== normalizeText(itemName)
      ) {
        // Nếu thực sự đổi sang báo mất món khác
        itemName = detectedItem.item_name;
        category = detectedItem.category;
      }
    }

    // 2. Màu sắc: Chỉ lấy màu của vật phẩm chính khi chưa có màu hoặc câu nói trực tiếp về màu vật phẩm (tránh lấy nhầm màu của sticker/ốp ở Tin 3 ghi đè màu chính!)
    const detectedColor = extractGeneralizedColor(text);
    if (detectedColor) {
      if (!color) {
        color = detectedColor;
      } else if (
        itemName &&
        new RegExp(`${normalizeText(itemName)}\\s+màu\\s+`, 'i').test(normalizeText(text))
      ) {
        color = detectedColor;
      }
    }

    // 3. Hợp nhất Tập vị trí nghi vấn theo phép OR (Không bao giờ ghi đè mất vị trí cũ!)
    const locData = extractLocationsAndCluster(text);
    for (const loc of locData.allExtractedLocations) {
      const exists = locationUnion.some((existing) => {
        const eNorm = normalizeText(existing);
        const lNorm = normalizeText(loc);
        return eNorm === lNorm;
      });
      if (!exists) {
        locationUnion.push(loc);
      }
    }

    // 4. Trích xuất đặc điểm khẳng định (+) và phủ định (-)
    const { confirmed, excluded } = extractStudentFeaturesFromMessage(text, itemName);

    for (const ex of excluded) {
      if (!excludedFeatures.some((x) => normalizeText(x) === normalizeText(ex))) {
        excludedFeatures.push(ex);
      }
      // Nếu sinh viên đính chính phủ định điều từng nói trước đó, loại bỏ khỏi confirmed
      confirmedFeatures = confirmedFeatures.filter(
        (cf) => !areFeaturesSemanticallyOverlapping(cf, ex)
      );
    }

    for (const cf of confirmed) {
      if (!confirmedFeatures.some((x) => normalizeText(x) === normalizeText(cf))) {
        confirmedFeatures.push(cf);
      }
      excludedFeatures = excludedFeatures.filter(
        (ex) => !areFeaturesSemanticallyOverlapping(cf, ex)
      );
    }
  });

  return {
    item_name: itemName,
    category: category || (itemName ? inferCategoryFromFreeNoun(itemName) : ''),
    color,
    suspected_locations: locationUnion,
    confirmed_features: confirmedFeatures,
    excluded_features: excludedFeatures,
    _engine: 'local',
  };
}

// ============================================================================
// 4. BỘ MÁY ĐỐI CHIẾU ĐA TẦNG & TẠO CÂU HỎI MỞ BẢO MẬT (CORE CT ALGORITHMS)
// ============================================================================

const GENERIC_FEATURE_STOPWORDS = new Set([
  'có', 'bị', 'một', 'cái', 'chiếc', 'phần', 'ở', 'gần', 'trên', 'dưới', 'bên', 'trong', 'ngoài',
  'mặt', 'của', 'em', 'mình', 'tôi', 'và', 'với', 'nhẹ', 'rất', 'hơi', 'màu', 'bình', 'nước',
  'tai', 'nghe', 'bluetooth', 'hộp', 'sạc', 'chìa', 'khóa', 'xe', 'máy', 'tính', 'ví', 'da', 'ô',
  'dù', 'gắn', 'bằng', 'hình', 'loại', 'nhỏ', 'lớn', 'được', 'làm', 'từ', 'chỗ', 'ngay',
]);

function expandFeatureTokens(text = '') {
  const norm = normalizeText(text).replace(/[,.;!?()/\\"-]/g, ' ');
  const rawWords = norm.split(/\s+/).filter((w) => w.length >= 2 && !GENERIC_FEATURE_STOPWORDS.has(w));
  const expanded = new Set(rawWords);

  // Bổ sung cụm từ đồng nghĩa đặc điểm (ví dụ "trầy" <-> "xước", "quai đeo" <-> "dây đeo")
  for (const group of FEATURE_SYNONYM_MAP) {
    const matchedGroup = group.some((term) => norm.includes(term));
    if (matchedGroup) {
      group.forEach((term) => expanded.add(term));
    }
  }

  return expanded;
}

function areFeaturesSemanticallyOverlapping(featA = '', featB = '') {
  const normA = normalizeText(featA);
  const normB = normalizeText(featB);
  if (!normA || !normB) return false;
  if (normA.includes(normB) || normB.includes(normA)) return true;

  const tokensA = expandFeatureTokens(normA);
  const tokensB = expandFeatureTokens(normB);
  let overlapCount = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) overlapCount += 1;
  }
  return overlapCount >= 1;
}

function getCanonicalItemGroup(name = '') {
  const norm = normalizeText(name);
  if (!norm) return '';
  for (const entry of ITEM_TAXONOMY) {
    if (normalizeText(entry.canonical) === norm) return entry.canonical;
    for (const syn of entry.synonyms) {
      if (norm.includes(normalizeText(syn)) || normalizeText(syn).includes(norm)) {
        return entry.canonical;
      }
    }
  }
  return norm;
}

function getColorRoot(colorStr = '') {
  const norm = normalizeText(colorStr);
  if (!norm || norm === 'chưa rõ màu') return null;
  for (const c of COLOR_DICTIONARY) {
    if (normalizeText(c.canonical) === norm || c.terms.some((t) => norm.includes(t))) {
      return c.root;
    }
  }
  return norm;
}

function getSpatialClustersForLocation(loc = '') {
  const norm = normalizeText(loc);
  const clusters = new Set();
  for (const c of CAMPUS_SPATIAL_GRAPH) {
    if (
      c.nodes.some((n) => norm.includes(normalizeText(n)) || normalizeText(n).includes(norm)) ||
      c.keywords.some((kw) => norm.includes(normalizeText(kw)))
    ) {
      clusters.add(c.clusterId);
    }
  }
  return clusters;
}

/**
 * THUẬT TOÁN CHẤM ĐIỂM ĐỐI CHIẾU ĐA TẦNG (0% -> 100%)
 * - Tên/Loại vật phẩm đồng nghĩa: +40đ
 * - Màu sắc: +20đ
 * - Không gian ngữ nghĩa (Spatial Graph OR Union): +25đ
 * - Đặc điểm khẳng định khớp: tối đa +15đ
 * - Đặc điểm phủ định mâu thuẫn trực tiếp: phạt -35đ
 */
export function computeItemMatch(mergedProfile, item) {
  if (!mergedProfile || !mergedProfile.item_name) {
    return {
      item,
      score: 0,
      isUnrelatedType: false,
      isFeatureVerified: false,
      hasConflict: false,
      spatialPair: null,
      matchedTags: [],
      conflictTags: [],
      breakdown: { itemScore: 0, colorScore: 0, locationScore: 0, featureBonus: 0, penalty: 0 },
    };
  }

  let itemScore = 0;
  let colorScore = 0;
  let locationScore = 0;
  let featureBonus = 0;
  let penalty = 0;
  const matchedTags = [];
  const conflictTags = [];
  let spatialPair = null;
  let isUnrelatedType = false;

  // 1. Đối chiếu Loại / Tên vật phẩm (+40đ)
  const studentCanonical = getCanonicalItemGroup(mergedProfile.item_name);
  const itemCanonical = getCanonicalItemGroup(item.item_name);
  const sWords = normalizeText(mergedProfile.item_name).split(' ').filter((w) => w.length >= 2);
  const iWords = normalizeText(item.item_name).split(' ').filter((w) => w.length >= 2);
  const wordOverlap = sWords.some((w) => iWords.includes(w));

  if (studentCanonical === itemCanonical || wordOverlap) {
    itemScore = 40;
    matchedTags.push({
      type: 'item',
      label: `Vật phẩm khớp: ${item.item_name} (+40đ)`,
    });
  } else {
    isUnrelatedType = true;
  }

  // Nếu khác hẳn loại đồ vật, không cộng nhầm điểm màu/vị trí để tránh nhiễu xếp hạng
  if (isUnrelatedType) {
    return {
      item,
      score: 0,
      isUnrelatedType: true,
      isFeatureVerified: false,
      hasConflict: false,
      spatialPair: null,
      matchedTags: [],
      conflictTags: [{ label: `Khác loại vật phẩm (${item.item_name})` }],
      breakdown: { itemScore: 0, colorScore: 0, locationScore: 0, featureBonus: 0, penalty: 0 },
    };
  }

  // 2. Đối chiếu Màu sắc (+20đ)
  if (mergedProfile.color) {
    const sRoot = getColorRoot(mergedProfile.color);
    const iRoot = getColorRoot(item.color);
    if (sRoot && iRoot) {
      if (
        sRoot === iRoot ||
        (sRoot === 'xanh_chung' && iRoot.startsWith('xanh_')) ||
        (iRoot === 'xanh_chung' && sRoot.startsWith('xanh_')) ||
        (sRoot === 'den' && iRoot === 'den_xam') ||
        (sRoot === 'den_xam' && (iRoot === 'den' || iRoot === 'xam_bac'))
      ) {
        colorScore = 20;
        matchedTags.push({
          type: 'color',
          label: `Màu sắc: ${item.color} (+20đ)`,
        });
      } else {
        conflictTags.push({
          type: 'color_diff',
          label: `Lệch màu (${mergedProfile.color} ≠ ${item.color})`,
        });
      }
    }
  }

  // 3. Đối chiếu Không gian Ngữ nghĩa - Phép giao với tập OR của Sinh viên (+25đ)
  const itemAllLocs = [item.location, ...(item.related_locations || [])].filter(Boolean);
  const itemClusters = new Set();
  itemAllLocs.forEach((l) => {
    getSpatialClustersForLocation(l).forEach((c) => itemClusters.add(c));
  });

  for (const sLoc of mergedProfile.suspected_locations || []) {
    const sNorm = normalizeText(sLoc);
    const directHit = itemAllLocs.find(
      (iLoc) => normalizeText(iLoc).includes(sNorm) || sNorm.includes(normalizeText(iLoc))
    );

    if (directHit) {
      locationScore = 25;
      spatialPair =
        normalizeText(sLoc) === normalizeText(item.location)
          ? `${item.location}`
          : `${sLoc} ↔ ${item.location}`;
      break;
    }

    const sClusters = getSpatialClustersForLocation(sLoc);
    const sharedCluster = Array.from(sClusters).find((c) => itemClusters.has(c));
    if (sharedCluster) {
      locationScore = 25;
      spatialPair = `${sLoc} ↔ ${item.location}`;
      break;
    }
  }

  if (locationScore > 0 && spatialPair) {
    matchedTags.push({
      type: 'location',
      label: `Không gian: ${spatialPair} (+25đ)`,
    });
  }

  // 4. Đối chiếu Đặc điểm Xác minh Động (+15đ thưởng / -35đ phạt mâu thuẫn)
  const itemFeatureTokens = expandFeatureTokens(item.distinctive_features);
  const itemFeatureNorm = normalizeText(item.distinctive_features);

  // 4a. Kiểm tra mâu thuẫn phủ định (-35đ)
  for (const exFeat of mergedProfile.excluded_features || []) {
    if (areFeaturesSemanticallyOverlapping(exFeat, item.distinctive_features)) {
      penalty = 35;
      conflictTags.push({
        type: 'excluded_conflict',
        label: `Mâu thuẫn phủ định: SV báo "không ${exFeat}" (-35đ)`,
      });
      break;
    }
  }

  // 4b. Kiểm tra khớp đặc điểm khẳng định (+15đ)
  let matchedFeatureKeywordCount = 0;
  let matchedStudentClaim = '';

  for (const confFeat of mergedProfile.confirmed_features || []) {
    const confTokens = expandFeatureTokens(confFeat);
    let localHits = 0;
    for (const tk of confTokens) {
      if (itemFeatureTokens.has(tk) || (tk.length >= 3 && itemFeatureNorm.includes(tk))) {
        localHits += 1;
      }
    }
    if (localHits > matchedFeatureKeywordCount) {
      matchedFeatureKeywordCount = localHits;
      matchedStudentClaim = confFeat;
    }
  }

  if (matchedFeatureKeywordCount >= 2) {
    featureBonus = 15;
  } else if (matchedFeatureKeywordCount === 1) {
    featureBonus = 13;
  }

  if (featureBonus > 0 && penalty === 0) {
    matchedTags.push({
      type: 'feature',
      label: `Khớp đặc điểm ẩn (+${featureBonus}đ)`,
    });
  }

  const rawTotal = itemScore + colorScore + locationScore + featureBonus - penalty;
  const finalScore = Math.max(0, Math.min(100, rawTotal));

  return {
    item,
    score: finalScore,
    isUnrelatedType: false,
    isFeatureVerified: featureBonus > 0 && penalty === 0,
    matchedStudentClaim,
    hasConflict: penalty > 0,
    spatialPair,
    matchedTags,
    conflictTags,
    breakdown: {
      itemScore,
      colorScore,
      locationScore,
      featureBonus,
      penalty,
    },
  };
}

/**
 * Phân tích toàn cục các ứng viên của một Hồ sơ báo mất để hỗ trợ Suy luận Thuật toán
 */
function analyzeCaseMatching(mergedProfile, allStorageItems) {
  const activeItems = allStorageItems.filter((it) => it.status === 'IN_STORAGE');
  if (!mergedProfile || !mergedProfile.item_name) {
    return {
      relevantCandidates: [],
      unrelatedItems: activeItems,
      ambiguousCandidates: [],
      verifiedWinner: null,
      allContradictedOrUnmatchedAfterClaim: false,
      reasoningState: {
        tone: 'neutral',
        title: 'Chờ thông tin mô tả ban đầu',
        explanation: 'Hồ sơ chưa có tin nhắn mô tả đồ thất lạc từ sinh viên.',
      },
    };
  }

  const scoredAll = activeItems.map((it) => computeItemMatch(mergedProfile, it));
  const relevantCandidates = scoredAll
    .filter((r) => !r.isUnrelatedType)
    .sort((a, b) => b.score - a.score);
  const unrelatedItems = scoredAll.filter((r) => r.isUnrelatedType).map((r) => r.item);

  const topCandidate = relevantCandidates[0] || null;
  const highCandidates = relevantCandidates.filter((c) => c.score >= 60 && !c.hasConflict);

  // Kiểm tra đã có ứng viên duy nhất vượt trội nhờ xác minh đặc điểm chưa
  let verifiedWinner = null;
  if (
    topCandidate &&
    topCandidate.isFeatureVerified &&
    topCandidate.score >= 75 &&
    (relevantCandidates.length === 1 || topCandidate.score - relevantCandidates[1].score >= 10)
  ) {
    verifiedWinner = topCandidate;
  }

  // Phát hiện đa ứng viên trùng lặp (Ambiguous Candidates): >= 2 ứng viên điểm cao gần nhau và chưa phân định xong
  let ambiguousCandidates = [];
  if (!verifiedWinner && highCandidates.length >= 2) {
    const maxScore = highCandidates[0].score;
    ambiguousCandidates = highCandidates.filter((c) => maxScore - c.score <= 15);
  }

  // Phát hiện điều kiện dừng nhánh phủ định (không có ứng viên khớp hoặc toàn bộ mâu thuẫn với đặc điểm SV khai)
  const studentProvidedSpecificFeatures =
    (mergedProfile.confirmed_features?.length || 0) > 0 ||
    (mergedProfile.excluded_features?.length || 0) > 0;

  const noViableCandidate =
    relevantCandidates.length === 0 ||
    relevantCandidates.every((c) => c.hasConflict || c.score < 55) ||
    (studentProvidedSpecificFeatures &&
      (mergedProfile.confirmed_features?.length || 0) > 0 &&
      relevantCandidates.every((c) => !c.isFeatureVerified && c.hasConflict));

  // Kiểm tra trường hợp SV đã khai đặc điểm khẳng định cụ thể nhưng KHÔNG khớp đặc điểm ẩn của bất kỳ món nào trong kho
  const unverifiedClaimMismatch =
    (mergedProfile.confirmed_features?.length || 0) > 0 &&
    relevantCandidates.length > 0 &&
    relevantCandidates.every((c) => !c.isFeatureVerified);

  let reasoningState;
  if (verifiedWinner) {
    reasoningState = {
      tone: 'success',
      title: `Đã phân tách thành công → Ứng viên ${verifiedWinner.item.id} đạt ${verifiedWinner.score}%`,
      explanation: `Sinh viên đã xác minh trúng đặc điểm ẩn thuộc nhóm [${verifiedWinner.item.feature_dimension}]. Đủ điều kiện an toàn để gửi Đề xuất Bàn giao hoặc chốt trả trực tiếp!`,
    };
  } else if (ambiguousCandidates.length >= 2) {
    const dims = Array.from(
      new Set(ambiguousCandidates.map((c) => `[${c.item.feature_dimension}]`))
    ).join(' và ');
    const ids = ambiguousCandidates.map((c) => `${c.item.id} (${c.score}%)`).join(', ');
    reasoningState = {
      tone: 'warning',
      title: `Phát hiện ${ambiguousCandidates.length} ứng viên đồng hạng/xấp xỉ: ${ids}`,
      explanation: `Chưa thể kết luận ngay để tránh trả nhầm đồ! Khuyến nghị bấm "AI Tạo Câu Hỏi Xác Minh Mở" để hỏi sinh viên về ${dims} mà không tiết lộ đáp án.`,
    };
  } else if (noViableCandidate) {
    reasoningState = {
      tone: 'danger',
      title: 'Nhánh phủ định: Chưa có vật phẩm phù hợp trong kho hiện tại',
      explanation:
        relevantCandidates.length === 0
          ? `Kho hiện chưa lưu giữ món "${mergedProfile.item_name}" nào. Khuyến nghị đưa hồ sơ vào Hàng đợi chờ để tự động Quét ngược khi có người nhặt được.`
          : 'Tất cả ứng viên cùng loại trong kho đều mâu thuẫn với đặc điểm sinh viên mô tả (-35đ). Khuyến nghị đánh dấu đưa vào Hàng đợi chờ đồ mới!',
    };
  } else if (unverifiedClaimMismatch) {
    reasoningState = {
      tone: 'danger',
      title: 'Cảnh báo lệch đặc điểm nhận dạng!',
      explanation: `Sinh viên đã nêu đặc điểm riêng nhưng chưa khớp với đặc điểm ẩn của ${topCandidate.item.id}. Hãy hỏi làm rõ thêm hoặc chuyển vào Hàng đợi chờ nếu xác nhận không phải món đồ này.`,
    };
  } else if (topCandidate) {
    reasoningState = {
      tone: 'info',
      title: `Có 1 ứng viên tiềm năng ${topCandidate.item.id} (${topCandidate.score}%) nhưng CHƯA xác minh đặc điểm ẩn`,
      explanation: `Mặc dù chỉ có 1 ứng viên nổi bật, theo nguyên tắc Bảo mật Bất đối xứng, Nhân viên cần hỏi mở về [${topCandidate.item.feature_dimension}] trước khi trao trả để chống nhận vơ.`,
    };
  } else {
    reasoningState = {
      tone: 'neutral',
      title: 'Đang phân tích dữ liệu đối chiếu',
      explanation: 'Hệ thống tự động cập nhật điểm ngay khi có tin nhắn mới.',
    };
  }

  return {
    relevantCandidates,
    unrelatedItems,
    ambiguousCandidates,
    verifiedWinner,
    noViableCandidate: noViableCandidate || unverifiedClaimMismatch,
    reasoningState,
  };
}

/**
 * Bộ kiểm tra Chống Lộ Đáp Án (Anti-Leak Guardrail) & Bộ Sinh Câu Hỏi Mở Tổng Quát
 * Đảm bảo TUYỆT ĐỐI KHÔNG chứa từ khóa đáp án cụ thể (vết xước gần nắp, con gấu, phi hành gia, số 42, Minh...)
 */
const DIMENSION_SAFE_PROMPTS = {
  'Phụ kiện đi kèm':
    'bên ngoài món đồ có gắn thêm phụ kiện hay vật trang trí nào đi kèm không (chẳng hạn như quai/dây đeo, móc treo hay vỏ ốp bảo vệ)',
  'Tình trạng bề mặt':
    'tình trạng bề mặt hoặc vỏ ngoài hiện tại của món đồ có dấu hiệu nhận biết nào đặc biệt không (chẳng hạn như trầy xước, nứt móp hay dán hình trang trí)',
  'Dấu ấn cá nhân / Nhãn hiệu':
    'món đồ thuộc nhãn hiệu/dòng sản phẩm nào và có ghi tên, ký hiệu cá nhân hay vật dụng riêng gì đi kèm không',
  'Kích cỡ / Kiểu dáng':
    'kiểu dáng thiết kế, kích thước hoặc chi tiết cấu tạo bên ngoài của món đồ có điểm gì nổi bật dễ nhận diện không',
};

function extractSensitiveAnswerTokens(candidates = []) {
  const genericAllowedInOpenQuestion = new Set([
    ...GENERIC_FEATURE_STOPWORDS,
    'dây', 'đeo', 'quai', 'móc', 'khóa', 'treo', 'ốp', 'vỏ', 'bọc', 'trầy', 'xước', 'nứt', 'móp',
    'dán', 'hình', 'sticker', 'tên', 'viết', 'tắt', 'nhãn', 'hiệu', 'dòng', 'phụ', 'kiện', 'tình',
    'trạng', 'bề', 'mặt', 'ngoài', 'thân', 'kích', 'cỡ', 'vết', 'kèm', 'đi', 'ghi', 'số',
  ]);

  const forbidden = new Set();
  for (const cand of candidates) {
    const rawFeat = normalizeText(cand.item?.distinctive_features || cand.distinctive_features || '');
    const words = rawFeat.replace(/[,.;!?()/\\"-]/g, ' ').split(/\s+/);
    for (const w of words) {
      if (w.length >= 2 && !genericAllowedInOpenQuestion.has(w)) {
        forbidden.add(w);
      }
    }
  }
  return forbidden;
}

function containsLeakedAnswer(questionText = '', candidates = []) {
  // Loại trừ các cụm từ nghiệp vụ tiêu chuẩn (như "xác minh") để không bắt nhầm tên riêng "Minh"
  const normQ = normalizeText(questionText)
    .replace(/\bxác\s+minh\b/g, '')
    .replace(/\bthông\s+minh\b/g, '');
  const qWords = new Set(normQ.replace(/[,.;!?()/\\"-]/g, ' ').split(/\s+/).filter(Boolean));
  const forbiddenTokens = extractSensitiveAnswerTokens(candidates);
  for (const secretWord of forbiddenTokens) {
    if (secretWord.length >= 2 && qWords.has(secretWord)) {
      return true;
    }
  }
  return false;
}

function localGenerateOpenVerificationQuestion(mergedProfile, targetCandidates = []) {
  const itemName = mergedProfile?.item_name ? mergedProfile.item_name.toLowerCase() : 'món đồ';
  const colorPart = mergedProfile?.color ? ` màu ${mergedProfile.color.toLowerCase()}` : '';

  const dimensions = Array.from(
    new Set(
      targetCandidates
        .map((c) => c.item?.feature_dimension || c.feature_dimension)
        .filter(Boolean)
    )
  );

  const selectedDims = dimensions.length > 0 ? dimensions : ['Tình trạng bề mặt', 'Phụ kiện đi kèm'];
  const inquiryParts = selectedDims.map(
    (dim) => DIMENSION_SAFE_PROMPTS[dim] || DIMENSION_SAFE_PROMPTS['Tình trạng bề mặt']
  );

  if (targetCandidates.length >= 2) {
    return `Chào bạn, hiện tại quầy đang tiếp nhận một số ${itemName}${colorPart} có khu vực tìm thấy khá khớp với thông tin của bạn. Để xác minh chính xác và tránh trao nhầm, bạn vui lòng mô tả thêm giúp mình: ${inquiryParts.join('; đồng thời ')} nhé?`;
  }

  return `Chào bạn, quầy có ghi nhận một ứng viên ${itemName}${colorPart} ở khu vực liên quan. Để hoàn tất bước xác minh bảo mật trước khi bàn giao, bạn cho mình hỏi thêm ${inquiryParts[0]} nhé?`;
}

// ============================================================================
// 5. KẾT NỐI LLM API (GOOGLE GEMINI & OPENAI/CUSTOM) VỚI TIMEOUT 12 GIÂY
// ============================================================================

async function callLLMWithTimeout(apiConfig, systemPrompt, userPrompt, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const apiKey = (apiConfig.apiKey || '').trim();
    if (!apiKey) {
      throw new Error('Chưa cấu hình API Key');
    }

    if (apiConfig.provider === 'gemini') {
      const model = (apiConfig.geminiModel || 'gemini-2.5-flash').trim();
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.15,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        throw new Error(`Gemini HTTP ${response.status}: ${errBody.slice(0, 140)}`);
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = safeParseJSON(rawText);
      if (!parsed) throw new Error('Phản hồi từ Gemini không phải JSON hợp lệ');
      return parsed;
    } else {
      const baseUrl = (
        apiConfig.openaiBaseUrl || 'https://api.openai.com/v1/chat/completions'
      ).trim();
      const model = (apiConfig.openaiModel || 'gpt-4o-mini').trim();

      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          temperature: 0.15,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        throw new Error(`API HTTP ${response.status}: ${errBody.slice(0, 140)}`);
      }

      const data = await response.json();
      const rawText = data?.choices?.[0]?.message?.content || '';
      const parsed = safeParseJSON(rawText);
      if (!parsed) throw new Error('Phản hồi từ OpenAI/Custom API không phải JSON hợp lệ');
      return parsed;
    }
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('Quá thời gian phản hồi 12 giây (Timeout)');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function smartParseFinderWithFallback(rawText, apiConfig, onFallbackNotice) {
  const canUseApi = Boolean(apiConfig?.apiKey?.trim()) && apiConfig?.useApiWhenAvailable;
  if (!canUseApi) {
    return localParseFinderInput(rawText);
  }

  const systemPrompt = `Bạn là bộ phân tích dữ liệu của Hệ Thống Đồ Thất Lạc Thông Minh trong khuôn viên đại học.
Hãy phân tích câu mô tả đồ nhặt được và CHỈ TRẢ VỀ JSON HỢP LỆ theo đúng schema sau:
{
  "item_name": "Tên đồ vật ngắn gọn chuẩn hóa tiếng Việt (VD: Bình nước, Tai nghe Bluetooth, Ví da, Sạc Macbook, Ô gấp...)",
  "category": "Một trong: Đồ cá nhân | Thiết bị điện tử | Ví & Giấy tờ | Chìa khóa & Thẻ | Dụng cụ học tập | Trang phục & Phụ kiện | Balo & Túi xách",
  "color": "Màu sắc chính chuẩn hóa (VD: Xanh dương, Trắng, Đen, Nâu...)",
  "location": "Vị trí nhặt cụ thể được nhắc tới",
  "related_locations": ["Mảng 3-4 địa điểm cùng cụm không gian trong trường đại học dễ nhầm lẫn với vị trí nhặt"],
  "distinctive_features": "Đặc điểm nhận dạng riêng chi tiết dùng để xác minh chủ sở hữu",
  "feature_dimension": "Chọn đúng 1 trong 4 nhãn: Phụ kiện đi kèm | Tình trạng bề mặt | Dấu ấn cá nhân / Nhãn hiệu | Kích cỡ / Kiểu dáng"
}`;

  try {
    const aiData = await callLLMWithTimeout(apiConfig, systemPrompt, rawText, 12000);
    const localBackup = localParseFinderInput(rawText);
    return {
      item_name: aiData.item_name || localBackup.item_name,
      category: aiData.category || localBackup.category,
      color: aiData.color || localBackup.color,
      location: aiData.location || localBackup.location,
      related_locations:
        Array.isArray(aiData.related_locations) && aiData.related_locations.length > 0
          ? aiData.related_locations.slice(0, 4)
          : localBackup.related_locations,
      distinctive_features: aiData.distinctive_features || localBackup.distinctive_features,
      feature_dimension: FEATURE_DIMENSIONS.includes(aiData.feature_dimension)
        ? aiData.feature_dimension
        : localBackup.feature_dimension,
      _engine: 'ai',
    };
  } catch (err) {
    if (onFallbackNotice) onFallbackNotice(err.message);
    return localParseFinderInput(rawText);
  }
}

async function smartMergeStudentCaseWithFallback(messages, apiConfig, onFallbackNotice) {
  const localMerged = localMergeStudentMessages(messages);
  const canUseApi = Boolean(apiConfig?.apiKey?.trim()) && apiConfig?.useApiWhenAvailable;
  const studentOnly = messages.filter((m) => m.sender === 'student');
  if (!canUseApi || studentOnly.length === 0) {
    return localMerged;
  }

  const transcript = messages
    .map((m) => `[${m.sender === 'student' ? 'Sinh viên' : 'Nhân viên'}]: ${m.text}`)
    .join('\n');

  const systemPrompt = `Bạn là bộ Hợp nhất Hồ sơ Đa lượt (Multi-turn Profile Merger) cho hệ thống tìm đồ thất lạc.
Hãy đọc toàn bộ lịch sử hội thoại và hợp nhất yêu cầu của Sinh viên thành JSON chuẩn:
QUY TẮC BẮT BUỘC:
1. suspected_locations: Giữ PHÉP HỢP (OR) tất cả vị trí sinh viên nghi ngờ làm rơi qua mọi tin nhắn (không xóa vị trí đầu khi sinh viên bổ sung vị trí mới).
2. confirmed_features: Mảng các đặc điểm nhận dạng khẳng định có trên đồ vật của sinh viên.
3. excluded_features: Mảng các đặc điểm sinh viên khẳng định KHÔNG CÓ trên đồ vật (VD: "dây đeo", "vết xước nắp"). Chỉ ghi tên đặc điểm bị phủ định ngắn gọn.
Trả về JSON:
{
  "item_name": "Tên vật phẩm chuẩn hóa",
  "category": "Danh mục vật phẩm",
  "color": "Màu sắc chính của vật phẩm",
  "suspected_locations": ["Vị trí 1", "Vị trí 2"],
  "confirmed_features": ["Đặc điểm có 1"],
  "excluded_features": ["Đặc điểm không có 1"]
}`;

  try {
    const aiMerged = await callLLMWithTimeout(apiConfig, systemPrompt, transcript, 12000);
    // Đảm bảo phép hợp OR không bao giờ làm rơi địa điểm đã bắt được bởi bộ quy tắc không gian
    const unionLocs = [...(Array.isArray(aiMerged.suspected_locations) ? aiMerged.suspected_locations : [])];
    for (const loc of localMerged.suspected_locations) {
      if (!unionLocs.some((u) => normalizeText(u) === normalizeText(loc))) {
        unionLocs.push(loc);
      }
    }
    return {
      item_name: aiMerged.item_name || localMerged.item_name,
      category: aiMerged.category || localMerged.category,
      color: aiMerged.color || localMerged.color,
      suspected_locations: unionLocs,
      confirmed_features:
        Array.isArray(aiMerged.confirmed_features) && aiMerged.confirmed_features.length > 0
          ? aiMerged.confirmed_features
          : localMerged.confirmed_features,
      excluded_features:
        Array.isArray(aiMerged.excluded_features) && aiMerged.excluded_features.length > 0
          ? aiMerged.excluded_features
          : localMerged.excluded_features,
      _engine: 'ai',
    };
  } catch (err) {
    if (onFallbackNotice) onFallbackNotice(err.message);
    return localMerged;
  }
}

async function smartGenerateQuestionWithFallback(mergedProfile, candidates, apiConfig, onFallbackNotice) {
  const safeLocalQuestion = localGenerateOpenVerificationQuestion(mergedProfile, candidates);
  const canUseApi = Boolean(apiConfig?.apiKey?.trim()) && apiConfig?.useApiWhenAvailable;
  if (!canUseApi || candidates.length === 0) {
    return { question: safeLocalQuestion, engine: 'local' };
  }

  // Không gửi trực tiếp nội dung bí mật thô nếu không cần thiết, chỉ gửi chiều thuộc tính và nhắc tuyệt đối cấm lộ đáp án
  const candidateSummary = candidates.map((c, idx) => ({
    ung_vien: idx + 1,
    chieu_thuoc_tinh_can_hoi: c.item.feature_dimension,
    khong_duoc_lo_chi_tiet_nay: c.item.distinctive_features,
  }));

  const systemPrompt = `Bạn là Nhân viên trực quầy Đồ thất lạc chuyên nghiệp, áp dụng Tư duy tính toán (Information Hiding).
Nhiệm vụ: Soạn 1 câu hỏi mở lịch sự bằng tiếng Việt gửi cho sinh viên để phân biệt các ứng viên đồ thất lạc đang trùng lặp.
QUY TẮC TỐI THƯỢNG:
- Chỉ hỏi theo CHIỀU THUỘC TÍNH TỔNG QUÁT (ví dụ: hỏi xem có gắn phụ kiện gì không, tình trạng vỏ ngoài có vết trầy xước/dán hình gì không, nhãn hiệu hoặc dấu hiệu tên cá nhân...).
- TUYỆT ĐỐI CẤM nhắc tới bất kỳ từ khóa đáp án cụ thể nào nằm trong "khong_duoc_lo_chi_tiet_nay" (ví dụ cấm hỏi "có hình con gấu không?", "có xước gần nắp không?", "có móc phi hành gia không?").
Trả về JSON: { "question": "Nội dung câu hỏi mở..." }`;

  const userPayload = JSON.stringify({
    vat_pham: mergedProfile.item_name,
    mau_sac: mergedProfile.color,
    cac_ung_vien: candidateSummary,
  });

  try {
    const res = await callLLMWithTimeout(apiConfig, systemPrompt, userPayload, 12000);
    const q = String(res?.question || '').trim();
    if (!q || containsLeakedAnswer(q, candidates)) {
      // Nếu LLM vô tình lộ từ khóa nhạy cảm, chốt chặn Anti-Leak tự động thay bằng câu hỏi an toàn tuyệt đối!
      return { question: safeLocalQuestion, engine: 'local_guarded' };
    }
    return { question: q, engine: 'ai' };
  } catch (err) {
    if (onFallbackNotice) onFallbackNotice(err.message);
    return { question: safeLocalQuestion, engine: 'local' };
  }
}

// ============================================================================
// 6. CÁC COMPONENT GIAO DIỆN PHỤ TRỢ (CT INSIGHT BADGE, STATUS PILLS)
// ============================================================================

function CTInsightBadge({ pillarKey, label, onOpenInsight }) {
  const info = CT_INSIGHTS[pillarKey];
  if (!info) return null;

  const colorClasses = {
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    amber: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100',
    rose: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
  }[info.color];

  return (
    <button
      type="button"
      onClick={() => onOpenInsight(pillarKey)}
      title={`Bấm để xem giải thích Tư duy tính toán: ${info.pillarVi}`}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer shadow-2xs ${colorClasses}`}
    >
      <Lightbulb className="w-3.5 h-3.5 shrink-0" />
      <span>CT Insight: {label || info.pillarVi}</span>
    </button>
  );
}

function CaseStatusBadge({ status }) {
  const map = {
    OPEN: {
      label: 'Mới tiếp nhận',
      cls: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    VERIFYING: {
      label: 'Đang xác minh',
      cls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    WAITING_MATCH: {
      label: 'Chờ đồ mới về kho',
      cls: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    PENDING_CONFIRM: {
      label: 'Chờ SV ký nhận',
      cls: 'bg-purple-50 text-purple-700 border-purple-200',
    },
    RETURNED: {
      label: 'Đã hoàn trả',
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
  };
  const cfg = map[status] || map.OPEN;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

// ============================================================================
// 7. COMPONENT CHÍNH: APP.JSX (TOÀN BỘ HỆ THỐNG TRONG 1 FILE DUY NHẤT)
// ============================================================================

export default function App() {
  // --- States Lưu trữ Bền vững với localStorage ---
  const [apiConfig, setApiConfig] = useState(() =>
    loadFromStorage(STORAGE_KEYS.API_CONFIG, DEFAULT_API_CONFIG)
  );
  const [items, setItems] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ITEMS, SEED_ITEMS)
  );
  const [cases, setCases] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CASES, SEED_CASES)
  );
  const [handovers, setHandovers] = useState(() =>
    loadFromStorage(STORAGE_KEYS.HANDOVERS, [])
  );

  // --- Navigation & UI States ---
  const [activeTab, setActiveTab] = useState('finder'); // 'finder' | 'student' | 'staff' | 'history'
  const [selectedStudentCaseId, setSelectedStudentCaseId] = useState(() =>
    cases[0]?.id || 'CASE-01'
  );
  const [selectedStaffCaseId, setSelectedStaffCaseId] = useState(() =>
    cases[0]?.id || 'CASE-01'
  );

  // --- Modals & Drawers ---
  const [showApiModal, setShowApiModal] = useState(false);
  const [ctDrawerPillar, setCtDrawerPillar] = useState(null); // null | 'overview' | 'decomposition' | 'pattern' | 'abstraction' | 'algorithm'
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [unverifiedConfirmDialog, setUnverifiedConfirmDialog] = useState(null); // { caseObj, candidateResult }
  const [directHandoverDialog, setDirectHandoverDialog] = useState(null); // { caseObj, candidateResult, note }

  // --- Toast Notifications ---
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type: 'info', ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, toast.duration || 5500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // --- Lưu tự động vào localStorage ---
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.API_CONFIG, JSON.stringify(apiConfig));
    } catch {
      // Bỏ qua nếu trình duyệt chặn quota
    }
  }, [apiConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    } catch {
      // Bỏ qua nếu trình duyệt chặn quota
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CASES, JSON.stringify(cases));
    } catch {
      // Bỏ qua nếu trình duyệt chặn quota
    }
  }, [cases]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HANDOVERS, JSON.stringify(handovers));
    } catch {
      // Bỏ qua nếu trình duyệt chặn quota
    }
  }, [handovers]);

  // --- Trạng thái kết nối AI hiển thị trên Header ---
  const isAiActive = Boolean(apiConfig.apiKey?.trim()) && apiConfig.useApiWhenAvailable;

  // --- Tab 1 States (Finder) ---
  const [finderRawText, setFinderRawText] = useState('');
  const [isParsingFinder, setIsParsingFinder] = useState(false);
  const [parsedDraft, setParsedDraft] = useState(null);
  const [newRelatedLocInput, setNewRelatedLocInput] = useState('');
  const [finderFilter, setFinderFilter] = useState('ALL');

  // --- Tab 2 States (Student) ---
  const [studentChatInput, setStudentChatInput] = useState('');
  const [isMergingStudent, setIsMergingStudent] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentMssv, setNewStudentMssv] = useState('');

  // --- Tab 3 States (Staff) ---
  const [staffChatInput, setStaffChatInput] = useState('');
  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [showUnrelatedItems, setShowUnrelatedItems] = useState(false);

  // --- Tab 4 States (History) ---
  const [historySearch, setHistorySearch] = useState('');
  const [historyMethodFilter, setHistoryMethodFilter] = useState('ALL');

  // --- API Modal Form States ---
  const [apiDraft, setApiDraft] = useState(apiConfig);
  const [showApiKeyPlain, setShowApiKeyPlain] = useState(false);
  const [isTestingApi, setIsTestingApi] = useState(false);
  const [apiTestResult, setApiTestResult] = useState(null);

  useEffect(() => {
    if (showApiModal) {
      setApiDraft(apiConfig);
      setApiTestResult(null);
    }
  }, [showApiModal, apiConfig]);

  // Refs tự động cuộn khung chat
  const studentChatEndRef = useRef(null);
  const staffChatEndRef = useRef(null);

  const currentStudentCase = useMemo(
    () => cases.find((c) => c.id === selectedStudentCaseId) || cases[0] || null,
    [cases, selectedStudentCaseId]
  );

  const currentStaffCase = useMemo(
    () => cases.find((c) => c.id === selectedStaffCaseId) || cases[0] || null,
    [cases, selectedStaffCaseId]
  );

  useEffect(() => {
    studentChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentStudentCase?.messages?.length, activeTab]);

  useEffect(() => {
    staffChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentStaffCase?.messages?.length, activeTab]);

  // --- Tính toán Kết quả Đối chiếu Thời gian thực cho Hồ sơ đang chọn ở Tab 3 ---
  const staffAnalysis = useMemo(() => {
    if (!currentStaffCase) return null;
    return analyzeCaseMatching(currentStaffCase.merged_profile, items);
  }, [currentStaffCase, items]);

  // --- Số liệu Badge trên Thanh Tab ---
  const storageCount = useMemo(
    () => items.filter((i) => i.status === 'IN_STORAGE').length,
    [items]
  );
  const activeCasesCount = useMemo(
    () => cases.filter((c) => c.status !== 'RETURNED' && c.messages.length > 0).length,
    [cases]
  );
  const pendingConfirmCount = useMemo(
    () => cases.filter((c) => c.status === 'PENDING_CONFIRM').length,
    [cases]
  );

  // ==========================================================================
  // CÁC HÀM XỬ LÝ NGHIỆP VỤ CHÍNH
  // ==========================================================================

  // 1. Reset toàn bộ dữ liệu mẫu
  const handleResetDemoData = () => {
    setItems(SEED_ITEMS);
    setCases(SEED_CASES);
    setHandovers([]);
    setSelectedStudentCaseId('CASE-01');
    setSelectedStaffCaseId('CASE-01');
    setFinderRawText('');
    setParsedDraft(null);
    setStudentChatInput('');
    setStaffChatInput('');
    addToast({
      type: 'success',
      title: 'Đã khôi phục dữ liệu mẫu ban đầu',
      message: 'Kho đồ đã đặt lại gồm 6 vật phẩm chuẩn (ITEM-01 → ITEM-06) và làm sạch lịch sử.',
    });
  };

  // 2. Test kết nối API (Timeout 12s) & Lưu cấu hình API
  const handleTestApiConnection = async () => {
    if (!apiDraft.apiKey?.trim()) {
      setApiTestResult({
        ok: false,
        msg: 'Vui lòng nhập API Key trước khi kiểm tra kết nối.',
      });
      return;
    }

    setIsTestingApi(true);
    setApiTestResult(null);
    try {
      const res = await callLLMWithTimeout(
        apiDraft,
        'Trả về JSON hợp lệ kiểm tra kết nối.',
        'Hãy trả về đúng JSON: {"status": "ok", "message": "Kết nối thành công"}',
        12000
      );
      if (res) {
        const modelUsed =
          apiDraft.provider === 'gemini' ? apiDraft.geminiModel : apiDraft.openaiModel;
        setApiTestResult({
          ok: true,
          msg: `Kết nối thành công tới mô hình "${modelUsed}"! Phản hồi JSON hợp lệ.`,
        });
        setApiDraft((prev) => ({ ...prev, lastVerifiedOk: true }));
      }
    } catch (err) {
      setApiTestResult({
        ok: false,
        msg: `Không thể kết nối: ${err.message}. Hệ thống vẫn hoạt động bình thường nhờ Bộ xử lý Ngữ nghĩa Nội bộ!`,
      });
      setApiDraft((prev) => ({ ...prev, lastVerifiedOk: false }));
    } finally {
      setIsTestingApi(false);
    }
  };

  const handleSaveApiConfig = () => {
    const cleaned = {
      ...apiDraft,
      apiKey: (apiDraft.apiKey || '').trim(),
      geminiModel: (apiDraft.geminiModel || 'gemini-2.5-flash').trim(),
      openaiModel: (apiDraft.openaiModel || 'gpt-4o-mini').trim(),
      openaiBaseUrl: (
        apiDraft.openaiBaseUrl || 'https://api.openai.com/v1/chat/completions'
      ).trim(),
    };
    setApiConfig(cleaned);
    setShowApiModal(false);
    addToast({
      type: 'success',
      title: cleaned.apiKey && cleaned.useApiWhenAvailable
        ? 'Đã bật chế độ AI API kết hợp Dự phòng Nội bộ'
        : 'Đang sử dụng Chế độ Thuật toán Nội bộ (Offline)',
      message: 'Cấu hình đã được lưu an toàn vào trình duyệt (localStorage).',
    });
  };

  // 3. Tab 1: Phân tích mô tả của Người nhặt
  const handleAnalyzeFinderText = async () => {
    if (!finderRawText.trim()) {
      addToast({
        type: 'warning',
        title: 'Chưa có nội dung mô tả',
        message: 'Hãy nhập mô tả món đồ nhặt được hoặc chọn một ví dụ nhập nhanh.',
      });
      return;
    }

    setIsParsingFinder(true);
    try {
      const result = await smartParseFinderWithFallback(
        finderRawText,
        apiConfig,
        (errReason) => {
          addToast({
            type: 'warning',
            title: 'Tự động chuyển sang Bộ phân tích Nội bộ',
            message: `API gặp sự cố (${errReason}) — Đã bóc tách mượt mà bằng Generalized Local Engine.`,
          });
        }
      );
      setParsedDraft(result);
      addToast({
        type: 'info',
        title:
          result._engine === 'ai'
            ? 'AI API đã bóc tách cấu trúc vật phẩm'
            : 'Smart Parser nội bộ đã chuẩn hóa thuộc tính',
        message: 'Bạn có thể kiểm tra, chỉnh sửa các trường bên dưới trước khi lưu vào kho.',
      });
    } finally {
      setIsParsingFinder(false);
    }
  };

  // 4. Tab 1: Lưu món đồ mới vào Kho & Chạy Quét Ngược Tự Động (Reverse Match Alert)
  const handleSaveItemToStorage = () => {
    if (!parsedDraft || !parsedDraft.item_name?.trim()) {
      addToast({
        type: 'warning',
        title: 'Thiếu tên vật phẩm',
        message: 'Vui lòng nhập tên vật phẩm trước khi lưu vào kho.',
      });
      return;
    }

    const nextNum = items.length + 1;
    const newId = `ITEM-${String(nextNum).padStart(2, '0')}`;
    const newItem = {
      id: newId,
      item_name: parsedDraft.item_name.trim(),
      category: parsedDraft.category || 'Đồ cá nhân',
      color: parsedDraft.color?.trim() || 'Chưa rõ màu',
      location: parsedDraft.location?.trim() || 'Khuôn viên trường',
      related_locations:
        parsedDraft.related_locations?.length > 0
          ? parsedDraft.related_locations
          : [parsedDraft.location || 'Khuôn viên trường'],
      distinctive_features:
        parsedDraft.distinctive_features?.trim() || 'Đối chiếu trực tiếp tại quầy',
      feature_dimension: parsedDraft.feature_dimension || 'Tình trạng bề mặt',
      status: 'IN_STORAGE',
      created_at: formatNowVi(),
    };

    const updatedItems = [newItem, ...items];
    setItems(updatedItems);
    setParsedDraft(null);
    setFinderRawText('');

    // --- QUÉT NGƯỢC TỰ ĐỘNG (REVERSE MATCH ENGINE) ---
    const waitingOrOpenCases = cases.filter(
      (c) =>
        ['OPEN', 'VERIFYING', 'WAITING_MATCH'].includes(c.status) &&
        c.merged_profile?.item_name
    );

    const matchedAlerts = [];
    for (const c of waitingOrOpenCases) {
      const matchRes = computeItemMatch(c.merged_profile, newItem);
      if (!matchRes.isUnrelatedType && !matchRes.hasConflict && matchRes.score >= 60) {
        matchedAlerts.push({ caseObj: c, matchRes });
      }
    }

    if (matchedAlerts.length > 0) {
      matchedAlerts.sort((a, b) => b.matchRes.score - a.matchRes.score);
      const topAlert = matchedAlerts[0];

      // Cập nhật thông báo hệ thống vào các hồ sơ chờ trùng khớp
      setCases((prevCases) =>
        prevCases.map((c) => {
          const hit = matchedAlerts.find((m) => m.caseObj.id === c.id);
          if (!hit) return c;
          const sysNotice = {
            id: `msg-rev-${Date.now()}-${c.id}`,
            sender: 'system',
            time: formatNowVi(),
            text: `🔔 Hệ thống Quét ngược Tự động: Kho vừa tiếp nhận vật phẩm mới [${newItem.id} - ${newItem.item_name}] có độ tương thích sơ bộ ${hit.matchRes.score}% với hồ sơ này. Nhân viên trực quầy đang tiến hành đối chiếu!`,
          };
          return {
            ...c,
            status: c.status === 'WAITING_MATCH' ? 'VERIFYING' : c.status,
            reverse_match_alert: {
              itemId: newItem.id,
              score: hit.matchRes.score,
            },
            messages: [...c.messages, sysNotice],
          };
        })
      );

      addToast({
        type: 'reverse_match',
        duration: 9000,
        title: `🚨 PHÁT HIỆN QUÉT NGƯỢC: Khớp ${topAlert.matchRes.score}% với hồ sơ đang chờ!`,
        message: `Món mới ${newItem.id} (${newItem.item_name}) trùng khớp cao với hồ sơ của SV ${topAlert.caseObj.student_name} (${topAlert.caseObj.student_id}).`,
        actionLabel: 'Mở Tab Nhân viên xử lý ngay',
        onAction: () => {
          setSelectedStaffCaseId(topAlert.caseObj.id);
          setActiveTab('staff');
        },
      });
    } else {
      addToast({
        type: 'success',
        title: `Đã lưu ${newItem.id} vào Kho đồ thất lạc`,
        message: `Đặc điểm nhận dạng ẩn đã được khóa bảo mật (🔒) trên danh sách công khai.`,
      });
    }
  };

  // 5. Tab 2: Tạo phiên báo mất mới cho sinh viên khác
  const handleCreateNewCase = (e) => {
    if (e) e.preventDefault();
    const name = newStudentName.trim();
    const mssv = newStudentMssv.trim();
    if (!name || !mssv) {
      addToast({
        type: 'warning',
        title: 'Thiếu thông tin sinh viên',
        message: 'Vui lòng nhập đầy đủ Họ tên và Mã số sinh viên (MSSV).',
      });
      return;
    }

    const nextIdx = cases.length + 1;
    const newCase = {
      id: `CASE-${String(nextIdx).padStart(2, '0')}`,
      student_name: name,
      student_id: mssv,
      status: 'OPEN',
      created_at: formatNowVi(),
      messages: [],
      merged_profile: {
        item_name: '',
        category: '',
        color: '',
        suspected_locations: [],
        confirmed_features: [],
        excluded_features: [],
      },
      pending_offer: null,
      reverse_match_alert: null,
    };

    setCases((prev) => [newCase, ...prev]);
    setSelectedStudentCaseId(newCase.id);
    setSelectedStaffCaseId(newCase.id);
    setNewStudentName('');
    setNewStudentMssv('');
    setShowNewCaseModal(false);

    addToast({
      type: 'success',
      title: `Đã mở hồ sơ báo mất ${newCase.id}`,
      message: `Sinh viên: ${name} (${mssv}). Hãy nhập mô tả đồ thất lạc trong khung chat.`,
    });
  };

  // 6. Tab 2: Sinh viên gửi tin nhắn -> Tự động Hợp nhất Hồ sơ Đa lượt & Tính lại điểm
  const handleSendStudentMessage = async (overrideText) => {
    const textToSend = (overrideText !== undefined ? overrideText : studentChatInput).trim();
    if (!textToSend || !currentStudentCase) return;

    if (currentStudentCase.status === 'RETURNED') {
      addToast({
        type: 'info',
        title: 'Hồ sơ này đã hoàn tất bàn giao',
        message: 'Bạn có thể bấm "+ Tạo yêu cầu báo mất mới" để báo mất vật phẩm khác.',
      });
      return;
    }

    const targetCaseId = currentStudentCase.id;
    const newMsg = {
      id: `msg-stu-${Date.now()}`,
      sender: 'student',
      text: textToSend,
      time: formatNowVi(),
    };

    const updatedMessages = [...currentStudentCase.messages, newMsg];
    if (overrideText === undefined) setStudentChatInput('');

    // Cập nhật tức thời bằng Local Merger để UI phản hồi 0 độ trễ, sau đó tinh chỉnh bằng AI nếu bật API
    const instantLocalMerged = localMergeStudentMessages(updatedMessages);

    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== targetCaseId) return c;
        const nextStatus =
          c.status === 'PENDING_CONFIRM'
            ? 'PENDING_CONFIRM'
            : c.messages.some((m) => m.sender === 'staff')
            ? 'VERIFYING'
            : 'OPEN';
        return {
          ...c,
          status: nextStatus,
          messages: updatedMessages,
          merged_profile: instantLocalMerged,
        };
      })
    );
    setSelectedStaffCaseId(targetCaseId);

    if (isAiActive) {
      setIsMergingStudent(true);
      try {
        const aiMerged = await smartMergeStudentCaseWithFallback(
          updatedMessages,
          apiConfig,
          (errReason) => {
            addToast({
              type: 'warning',
              title: 'Smart Merger nội bộ đã đảm nhận hợp nhất',
              message: `API phản hồi lỗi (${errReason}) — Hồ sơ vẫn được gộp chính xác.`,
            });
          }
        );
        setCases((prev) =>
          prev.map((c) => (c.id === targetCaseId ? { ...c, merged_profile: aiMerged } : c))
        );
      } finally {
        setIsMergingStudent(false);
      }
    }
  };

  // 7. Tab 3: Nhân viên tạo Câu hỏi Xác minh Mở (AI / Generalized Engine + Chốt chặn chống lộ đáp án)
  const handleGenerateOpenQuestion = async () => {
    if (!currentStaffCase || !staffAnalysis) return;

    const targetCands =
      staffAnalysis.ambiguousCandidates.length >= 2
        ? staffAnalysis.ambiguousCandidates
        : staffAnalysis.relevantCandidates.slice(0, 3);

    if (targetCands.length === 0) {
      addToast({
        type: 'warning',
        title: 'Chưa có ứng viên cùng loại để tạo câu hỏi',
        message: 'Bạn có thể nhắn hỏi thêm thông tin chung hoặc chuyển hồ sơ vào Hàng đợi chờ.',
      });
      return;
    }

    setIsGeneratingQuestion(true);
    try {
      const { question, engine } = await smartGenerateQuestionWithFallback(
        currentStaffCase.merged_profile,
        targetCands,
        apiConfig,
        (errReason) => {
          addToast({
            type: 'warning',
            title: 'Đã sinh câu hỏi mở bằng Thuật toán Nội bộ',
            message: `API gặp sự cố (${errReason}) — Câu hỏi mở an toàn đã sẵn sàng.`,
          });
        }
      );
      setStaffChatInput(question);
      addToast({
        type: 'info',
        title:
          engine === 'ai'
            ? 'AI đã soạn câu hỏi mở (Đã kiểm duyệt chống lộ đáp án)'
            : 'Đã tạo câu hỏi mở theo chiều thuộc tính',
        message: 'Nội dung đã được điền vào ô soạn tin Cột 3 để Nhân viên kiểm tra và gửi đi.',
      });
    } finally {
      setIsGeneratingQuestion(false);
    }
  };

  // 8. Tab 3: Nhân viên gửi tin nhắn thẩm vấn cho Sinh viên
  const handleSendStaffMessage = (customText) => {
    const text = (customText !== undefined ? customText : staffChatInput).trim();
    if (!text || !currentStaffCase) return;

    const newMsg = {
      id: `msg-stf-${Date.now()}`,
      sender: 'staff',
      text,
      time: formatNowVi(),
    };

    setCases((prev) =>
      prev.map((c) =>
        c.id === currentStaffCase.id
          ? {
              ...c,
              status: c.status === 'RETURNED' ? 'RETURNED' : 'VERIFYING',
              messages: [...c.messages, newMsg],
            }
          : c
      )
    );

    if (customText === undefined) setStaffChatInput('');
  };

  // 9. Tab 3: Nhân viên gửi Đề xuất Bàn giao sang Tab 2 (Có kiểm tra xác minh đặc điểm ẩn)
  const initiateProposalToStudent = (candidateResult, forceSend = false) => {
    if (!currentStaffCase) return;

    if (!candidateResult.isFeatureVerified && !forceSend) {
      setUnverifiedConfirmDialog({
        caseObj: currentStaffCase,
        candidateResult,
      });
      return;
    }

    setUnverifiedConfirmDialog(null);
    const { item, score, matchedStudentClaim } = candidateResult;

    const verifiedStatement =
      matchedStudentClaim ||
      (currentStaffCase.merged_profile?.confirmed_features?.length > 0
        ? currentStaffCase.merged_profile.confirmed_features.join('; ')
        : 'Đã đối chiếu thông tin mô tả với nhân viên trực quầy');

    const offerPayload = {
      item_id: item.id,
      item_name: item.item_name,
      color: item.color,
      general_location: extractLocationsAndCluster(item.location).clusterLabel,
      match_score: score,
      student_verified_statement: verifiedStatement,
      offered_at: formatNowVi(),
    };

    const staffOfferMsg = {
      id: `msg-offer-${Date.now()}`,
      sender: 'staff',
      isOfferNotice: true,
      text: `✅ Quầy quản lý đã đối chiếu thành công và gửi Yêu cầu xác nhận nhận đồ [${item.id} - ${item.item_name}]. Vui lòng kiểm tra thẻ xác nhận bên dưới và bấm Ký nhận nếu đúng là vật phẩm của bạn.`,
      time: formatNowVi(),
    };

    setCases((prev) =>
      prev.map((c) =>
        c.id === currentStaffCase.id
          ? {
              ...c,
              status: 'PENDING_CONFIRM',
              pending_offer: offerPayload,
              reverse_match_alert: null,
              messages: [...c.messages, staffOfferMsg],
            }
          : c
      )
    );

    addToast({
      type: 'success',
      title: `Đã gửi đề xuất trả món ${item.id} sang cổng Sinh viên`,
      message: 'Hãy chuyển sang Tab 2 (Người mất đồ) để xem Thẻ Đề xuất Bàn giao và bấm Ký nhận!',
      actionLabel: 'Sang Tab Sinh viên ký nhận',
      onAction: () => {
        setSelectedStudentCaseId(currentStaffCase.id);
        setActiveTab('student');
      },
    });
  };

  // 10. Hoàn tất Bàn giao (Từ nút Ký nhận ở Tab 2 HOẶC Chốt bàn giao trực tiếp ở Tab 3)
  const finalizeHandover = ({ caseObj, itemId, matchScore, methodLabel, verificationNote }) => {
    const targetItem = items.find((i) => i.id === itemId);
    if (!targetItem || !caseObj) return;

    const receiptId = `BB-2026-${String(handovers.length + 1).padStart(3, '0')}`;
    const timestamp = formatNowVi();

    const newRecord = {
      receipt_id: receiptId,
      item_id: targetItem.id,
      item_name: targetItem.item_name,
      color: targetItem.color,
      original_location: targetItem.location,
      distinctive_features: targetItem.distinctive_features,
      student_name: caseObj.student_name,
      student_id: caseObj.student_id,
      case_id: caseObj.id,
      match_score: matchScore,
      verification_method: methodLabel,
      verification_note: verificationNote || '',
      handover_time: timestamp,
      status: 'RETURNED',
    };

    // 1. Đổi trạng thái món đồ sang RETURNED (tự động ẩn khỏi bộ đối chiếu Tab 3)
    setItems((prev) =>
      prev.map((it) => (it.id === targetItem.id ? { ...it, status: 'RETURNED' } : it))
    );

    // 2. Ghi vào Lịch sử bàn giao (Tab 4)
    setHandovers((prev) => [newRecord, ...prev]);

    // 3. Cập nhật Hồ sơ báo mất sang RETURNED
    const doneMsg = {
      id: `msg-done-${Date.now()}`,
      sender: 'system',
      time: timestamp,
      text: `🎉 HOÀN TẤT BÀN GIAO (Mã biên bản: ${receiptId}): Vật phẩm [${targetItem.id} - ${targetItem.item_name}] đã được trao trả thành công cho sinh viên ${caseObj.student_name} (${caseObj.student_id}) qua phương thức "${methodLabel}".`,
    };

    setCases((prev) =>
      prev.map((c) =>
        c.id === caseObj.id
          ? {
              ...c,
              status: 'RETURNED',
              pending_offer: null,
              reverse_match_alert: null,
              messages: [...c.messages, doneMsg],
            }
          : c
      )
    );

    setDirectHandoverDialog(null);

    addToast({
      type: 'success',
      title: `Bàn giao thành công! Mã biên bản: ${receiptId}`,
      message: `${targetItem.id} (${targetItem.item_name}) đã chuyển sang trạng thái RETURNED và lưu vào Sổ bàn giao.`,
      actionLabel: 'Xem Lịch sử bàn giao',
      onAction: () => setActiveTab('history'),
    });
  };

  // 11. Điều kiện dừng nhánh phủ định: Đưa hồ sơ vào Hàng đợi chờ đồ mới (Waiting Queue)
  const handleMoveCaseToWaitingQueue = () => {
    if (!currentStaffCase) return;
    const itemLabel = currentStaffCase.merged_profile?.item_name || 'vật phẩm';
    const politeMsg = {
      id: `msg-wait-${Date.now()}`,
      sender: 'staff',
      time: formatNowVi(),
      text: `Chào ${currentStaffCase.student_name}, sau khi đối chiếu kỹ các đặc điểm nhận dạng riêng bạn cung cấp, hiện tại các mẫu ${itemLabel.toLowerCase()} đang lưu trong kho chưa trùng khớp với món đồ của bạn. Hệ thống đã chuyển hồ sơ sang chế độ "Hàng đợi Quét ngược Tự động" — ngay khi có người nhặt được món đồ phù hợp mang tới quầy, hệ thống sẽ báo ngay cho bạn nhé!`,
    };

    setCases((prev) =>
      prev.map((c) =>
        c.id === currentStaffCase.id
          ? {
              ...c,
              status: 'WAITING_MATCH',
              pending_offer: null,
              messages: [...c.messages, politeMsg],
            }
          : c
      )
    );

    addToast({
      type: 'info',
      title: `Đã chuyển ${currentStaffCase.id} vào Hàng đợi chờ (Waiting Queue)`,
      message: 'Khi Tab 1 lưu món đồ mới khớp mô tả, hệ thống Quét ngược sẽ lập tức phát cảnh báo!',
    });
  };

  // --- Lọc danh sách Tab 1 & Tab 4 ---
  const filteredPublicItems = useMemo(() => {
    if (finderFilter === 'ALL') return items;
    return items.filter((it) => it.status === finderFilter);
  }, [items, finderFilter]);

  const filteredHandovers = useMemo(() => {
    return handovers.filter((h) => {
      if (historyMethodFilter !== 'ALL' && h.verification_method !== historyMethodFilter) {
        return false;
      }
      if (!historySearch.trim()) return true;
      const q = normalizeText(historySearch);
      return (
        normalizeText(h.receipt_id).includes(q) ||
        normalizeText(h.item_id).includes(q) ||
        normalizeText(h.item_name).includes(q) ||
        normalizeText(h.student_name).includes(q) ||
        normalizeText(h.student_id).includes(q) ||
        normalizeText(h.distinctive_features).includes(q)
      );
    });
  }, [handovers, historySearch, historyMethodFilter]);

  // ==========================================================================
  // RENDER GIAO DIỆN CHÍNH
  // ==========================================================================

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* =====================================================================
          HEADER TRÊN CÙNG
      ===================================================================== */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-2xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Logo & Tên hệ thống */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Hệ Thống Xử Lý Đồ Thất Lạc Thông Minh
                </h1>
                <span className="hidden md:inline-flex text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100">
                  Smart Lost &amp; Found
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Ứng dụng 4 Trụ cột Tư duy tính toán &amp; Mô hình Xác minh Hai chiều Bất đối xứng
              </p>
            </div>
          </div>

          {/* Cụm trạng thái & nút điều khiển */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Badge Trạng thái AI / Nội bộ */}
            {isAiActive ? (
              <button
                type="button"
                onClick={() => setShowApiModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
              >
                <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                <span>AI API: Đã kết nối</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowApiModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition cursor-pointer"
              >
                <Cpu className="w-3.5 h-3.5 text-amber-600" />
                <span>Chế độ Thuật toán Nội bộ (Offline)</span>
              </button>
            )}

            {/* Nút Cẩm nang Tư duy tính toán */}
            <button
              type="button"
              onClick={() => setCtDrawerPillar('overview')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 shadow-2xs transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Cẩm nang Tư duy tính toán</span>
            </button>

            {/* Nút Cài đặt API */}
            <button
              type="button"
              onClick={() => setShowApiModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-slate-500" />
              <span>Cài đặt API</span>
            </button>

            {/* Nút Reset dữ liệu mẫu */}
            <button
              type="button"
              onClick={handleResetDemoData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset dữ liệu mẫu</span>
            </button>
          </div>
        </div>

        {/* Thanh Điều Hướng 4 Phân Hệ (Decomposition) */}
        <div className="bg-slate-50/80 border-t border-slate-200/80">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 overflow-x-auto">
            <nav className="flex items-center gap-1 py-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('finder')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeTab === 'finder'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                <PackagePlus className="w-4 h-4" />
                <span>1. Người nhặt được đồ</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                    activeTab === 'finder' ? 'bg-indigo-500 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {storageCount} lưu kho
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('student')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeTab === 'student'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                <UserSearch className="w-4 h-4" />
                <span>2. Người mất đồ (Sinh viên)</span>
                {pendingConfirmCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] bg-purple-500 text-white animate-pulse">
                    {pendingConfirmCount} chờ ký nhận
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('staff')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeTab === 'staff'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                <Headset className="w-4 h-4" />
                <span>3. Nhân viên trực quầy (CT Center)</span>
                {activeCasesCount > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                      activeTab === 'staff'
                        ? 'bg-indigo-500 text-white'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {activeCasesCount} hồ sơ mở
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeTab === 'history'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>4. Lịch sử bàn giao</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                    activeTab === 'history'
                      ? 'bg-indigo-500 text-white'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {handovers.length}
                </span>
              </button>
            </nav>

            <div className="hidden lg:block shrink-0 py-1">
              <CTInsightBadge
                pillarKey="decomposition"
                label="Phân rã 4 Phân hệ"
                onOpenInsight={setCtDrawerPillar}
              />
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
          NỘI DUNG CHÍNH THEO TAB
      ===================================================================== */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5">
        {/* ===================================================================
            TAB 1: NGƯỜI NHẶT ĐƯỢC ĐỒ (FINDER INTAKE & ABSTRACTION)
        =================================================================== */}
        {activeTab === 'finder' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Khung Nhập Mô tả Tự nhiên */}
              <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-indigo-600" />
                        <span>Tiếp nhận &amp; Bóc tách Mô tả Đồ nhặt được</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Nhập lời kể tự nhiên cho bất kỳ đồ vật nào — Hệ thống tự chuẩn hóa thuộc tính, suy luận vùng lân cận và tách riêng đặc điểm ẩn.
                      </p>
                    </div>
                    <CTInsightBadge
                      pillarKey="abstraction"
                      label="Trừu tượng hóa"
                      onOpenInsight={setCtDrawerPillar}
                    />
                  </div>

                  {/* Các Chip Ví dụ Nhập Nhanh Đa Dạng */}
                  <div className="mb-3">
                    <span className="text-xs font-semibold text-slate-600 block mb-1.5">
                      Ví dụ nhập nhanh đa dạng (bấm để điền mẫu):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {FINDER_QUICK_EXAMPLES.map((ex, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setFinderRawText(ex.text);
                          }}
                          className="text-xs px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 border border-slate-200 transition cursor-pointer"
                        >
                          + {ex.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Textarea nhập tự do */}
                  <textarea
                    rows={4}
                    value={finderRawText}
                    onChange={(e) => setFinderRawText(e.target.value)}
                    placeholder="Ví dụ: Mình vừa nhặt được một chiếc máy ảnh Fujifilm màu bạc ở sảnh hội trường, có gắn dây đeo thổ cẩm màu đỏ..."
                    className="w-full rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-3.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition"
                  />
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
                  <span className="text-xs text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    Hỗ trợ tự động quét ngược các hồ sơ báo mất đang chờ ngay khi lưu!
                  </span>
                  <button
                    type="button"
                    disabled={isParsingFinder}
                    onClick={handleAnalyzeFinderText}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold shadow-xs transition cursor-pointer"
                  >
                    {isParsingFinder ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang phân tích ngữ nghĩa...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Phân Tích Đặc Điểm (AI / Smart Parser)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Khung Xem trước & Chỉnh sửa Linh hoạt */}
              <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-2xs p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <SlidersHorizontal className="w-5 h-5 text-indigo-600" />
                      <span>Khung Xem trước &amp; Chuẩn hóa Cấu trúc JSON</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Kiểm tra hoặc tinh chỉnh các thuộc tính đã trừu tượng hóa trước khi đưa vào kho lưu trữ.
                    </p>
                  </div>
                  {parsedDraft && (
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      Nguồn: {parsedDraft._engine === 'ai' ? 'AI API' : 'Smart Local Parser'}
                    </span>
                  )}
                </div>

                {!parsedDraft ? (
                  <div className="h-64 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 flex flex-col items-center justify-center text-center p-6">
                    <Layers className="w-10 h-10 text-slate-300 mb-2" />
                    <p className="text-sm font-medium text-slate-600">
                      Chưa có dữ liệu bóc tách
                    </p>
                    <p className="text-xs text-slate-400 max-w-sm mt-1">
                      Nhập mô tả tự nhiên ở khung bên trái và bấm &ldquo;Phân Tích Đặc Điểm&rdquo; để xem hệ thống tách bạch thuộc tính công khai và thuộc tính xác minh ẩn.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Tên vật phẩm chuẩn hóa
                        </label>
                        <input
                          type="text"
                          value={parsedDraft.item_name}
                          onChange={(e) =>
                            setParsedDraft({ ...parsedDraft, item_name: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Danh mục
                        </label>
                        <input
                          type="text"
                          value={parsedDraft.category}
                          onChange={(e) =>
                            setParsedDraft({ ...parsedDraft, category: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Màu sắc
                        </label>
                        <input
                          type="text"
                          value={parsedDraft.color}
                          onChange={(e) =>
                            setParsedDraft({ ...parsedDraft, color: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Vị trí nhặt ghi nhận
                        </label>
                        <input
                          type="text"
                          value={parsedDraft.location}
                          onChange={(e) =>
                            setParsedDraft({ ...parsedDraft, location: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Chiều thuộc tính (Phục vụ hỏi mở)
                        </label>
                        <select
                          value={parsedDraft.feature_dimension}
                          onChange={(e) =>
                            setParsedDraft({
                              ...parsedDraft,
                              feature_dimension: e.target.value,
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm bg-white focus:border-indigo-500 outline-none"
                        >
                          {FEATURE_DIMENSIONS.map((dim) => (
                            <option key={dim} value={dim}>
                              {dim}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Các tag địa điểm liên quan cùng cụm không gian */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Khu vực lân cận suy luận từ Bản đồ Không gian (Related Locations)
                      </label>
                      <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-lg border border-slate-200 bg-slate-50">
                        {(parsedDraft.related_locations || []).map((loc, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                          >
                            <MapPin className="w-3 h-3" />
                            <span>{loc}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setParsedDraft({
                                  ...parsedDraft,
                                  related_locations: parsedDraft.related_locations.filter(
                                    (_, i) => i !== idx
                                  ),
                                })
                              }
                              className="hover:text-rose-600 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                        <div className="inline-flex items-center gap-1">
                          <input
                            type="text"
                            value={newRelatedLocInput}
                            onChange={(e) => setNewRelatedLocInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && newRelatedLocInput.trim()) {
                                e.preventDefault();
                                setParsedDraft({
                                  ...parsedDraft,
                                  related_locations: [
                                    ...(parsedDraft.related_locations || []),
                                    newRelatedLocInput.trim(),
                                  ],
                                });
                                setNewRelatedLocInput('');
                              }
                            }}
                            placeholder="+ Thêm vùng..."
                            className="text-xs px-2 py-1 rounded border border-slate-300 bg-white w-28 outline-none focus:border-indigo-500"
                          />
                          {newRelatedLocInput.trim() && (
                            <button
                              type="button"
                              onClick={() => {
                                setParsedDraft({
                                  ...parsedDraft,
                                  related_locations: [
                                    ...(parsedDraft.related_locations || []),
                                    newRelatedLocInput.trim(),
                                  ],
                                });
                                setNewRelatedLocInput('');
                              }}
                              className="p-1 rounded bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Đặc điểm nhận dạng ẩn */}
                    <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-amber-900 mb-1">
                        <Lock className="w-3.5 h-3.5 text-amber-700" />
                        <span>Đặc điểm nhận dạng ẩn (Sẽ được khóa bảo mật trên bảng công khai)</span>
                      </label>
                      <input
                        type="text"
                        value={parsedDraft.distinctive_features}
                        onChange={(e) =>
                          setParsedDraft({
                            ...parsedDraft,
                            distinctive_features: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-amber-500 outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setParsedDraft(null)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 border border-slate-200 hover:bg-slate-100 cursor-pointer"
                      >
                        Hủy xem trước
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveItemToStorage}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-xs transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Lưu vào Kho đồ thất lạc</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Danh sách Kho đồ Công khai (Áp dụng Information Hiding chống nhận vơ) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-slate-900">
                      Danh sách Kho đồ Công khai (Chế độ Bảo mật Chống nhận vơ)
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      <Lock className="w-3 h-3" />
                      Information Hiding Active
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Chỉ công bố thông tin nhận biết sơ bộ. Mọi đặc điểm chi tiết (`distinctive_features`) đều bị che khóa hoàn toàn để ngăn kẻ gian đọc trước đáp án rồi sang Tab 2 mạo nhận.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
                  {[
                    { key: 'ALL', label: `Tất cả (${items.length})` },
                    { key: 'IN_STORAGE', label: `Đang lưu kho (${storageCount})` },
                    { key: 'RETURNED', label: `Đã hoàn trả (${items.length - storageCount})` },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setFinderFilter(f.key)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                        finderFilter === f.key
                          ? 'bg-white text-indigo-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-b border-slate-200">
                      <th className="py-3 px-4 font-semibold">Mã ID</th>
                      <th className="py-3 px-4 font-semibold">Tên đồ vật &amp; Danh mục</th>
                      <th className="py-3 px-4 font-semibold">Màu sắc</th>
                      <th className="py-3 px-4 font-semibold">Khu vực chung</th>
                      <th className="py-3 px-4 font-semibold">Đặc điểm nhận dạng riêng</th>
                      <th className="py-3 px-4 font-semibold">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredPublicItems.map((it) => {
                      const generalCluster = extractLocationsAndCluster(it.location).clusterLabel;
                      return (
                        <tr key={it.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3.5 px-4 font-mono font-bold text-indigo-700 text-xs">
                            {it.id}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-900">{it.item_name}</div>
                            <div className="text-xs text-slate-500">{it.category}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                              <Palette className="w-3 h-3 text-slate-500" />
                              {it.color}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-700">
                            <span className="inline-flex items-center gap-1 font-medium">
                              <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                              {generalCluster}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 text-xs select-none">
                              <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                              <span className="italic">
                                Đã ẩn bảo mật chống nhận vơ (Chỉ Nhân viên xem)
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            {it.status === 'IN_STORAGE' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                Đang lưu kho
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                RETURNED - Đã trả
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 2: NGƯỜI MẤT ĐỒ (STUDENT MULTI-TURN REPORT & VERIFICATION)
        =================================================================== */}
        {activeTab === 'student' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Cột Trái: Quản lý Phiên báo mất & Hồ sơ Yêu cầu Thống nhất */}
            <div className="lg:col-span-4 space-y-5">
              {/* Case Switcher */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <UserSearch className="w-4 h-4 text-indigo-600" />
                    <span>Phiên Báo Mất Của Sinh Viên</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowNewCaseModal(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>+ Tạo yêu cầu báo mất mới</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {cases.map((c) => {
                    const isSelected = c.id === currentStudentCase?.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedStudentCaseId(c.id);
                          setSelectedStaffCaseId(c.id);
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-50/90 border-indigo-400 ring-1 ring-indigo-300'
                            : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-xs text-indigo-700 font-mono">
                            {c.id}
                          </span>
                          <CaseStatusBadge status={c.status} />
                        </div>
                        <div className="font-semibold text-sm text-slate-900 mt-1">
                          {c.student_name} — <span className="text-slate-600">{c.student_id}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">
                          {c.merged_profile?.item_name
                            ? `Tìm: ${c.merged_profile.item_name} (${c.merged_profile.color || 'Chưa rõ màu'})`
                            : 'Chưa gửi tin nhắn báo mất'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Preview Hồ sơ Yêu cầu Thống nhất (Merged Profile) */}
              {currentStudentCase && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <GitMerge className="w-4 h-4 text-emerald-600" />
                        <span>Hồ sơ Yêu cầu Thống nhất (Auto-Merged)</span>
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Tự động hợp nhất tất cả tin nhắn đính chính/bổ sung của bạn theo thời gian thực.
                      </p>
                    </div>
                    <CTInsightBadge
                      pillarKey="pattern"
                      label="Hợp nhất OR"
                      onOpenInsight={setCtDrawerPillar}
                    />
                  </div>

                  {isMergingStudent && (
                    <div className="mb-2 flex items-center gap-1.5 text-xs text-indigo-600">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Đang hợp nhất ngữ nghĩa đa lượt...</span>
                    </div>
                  )}

                  {!currentStudentCase.merged_profile?.item_name ? (
                    <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 text-center">
                      Hãy gửi tin nhắn đầu tiên để xem hệ thống trích xuất và hợp nhất hồ sơ!
                    </div>
                  ) : (
                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                          <span className="text-slate-500 block">Vật phẩm cần tìm</span>
                          <span className="font-bold text-slate-900 text-sm">
                            {currentStudentCase.merged_profile.item_name}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                          <span className="text-slate-500 block">Màu sắc</span>
                          <span className="font-bold text-slate-900 text-sm">
                            {currentStudentCase.merged_profile.color || 'Chưa xác định'}
                          </span>
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-indigo-50/70 border border-indigo-200">
                        <span className="font-semibold text-indigo-900 block mb-1">
                          Tập vị trí nghi vấn (Phép hợp OR — Không ghi đè):
                        </span>
                        {currentStudentCase.merged_profile.suspected_locations.length === 0 ? (
                          <span className="text-slate-500 italic">Chưa nêu vị trí</span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {currentStudentCase.merged_profile.suspected_locations.map(
                              (loc, idx) => (
                                <React.Fragment key={idx}>
                                  {idx > 0 && (
                                    <span className="text-[10px] font-bold text-indigo-600 px-1">
                                      OR
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 rounded-full bg-white text-indigo-800 border border-indigo-300 font-semibold">
                                    {loc}
                                  </span>
                                </React.Fragment>
                              )
                            )}
                          </div>
                        )}
                      </div>

                      <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
                        <span className="font-semibold text-emerald-900 block mb-1">
                          Đặc điểm khẳng định có (+):
                        </span>
                        {currentStudentCase.merged_profile.confirmed_features.length === 0 ? (
                          <span className="text-slate-500 italic">
                            Chưa khai đặc điểm chi tiết
                          </span>
                        ) : (
                          <ul className="space-y-1">
                            {currentStudentCase.merged_profile.confirmed_features.map((f, i) => (
                              <li key={i} className="text-emerald-800 font-medium flex items-start gap-1">
                                <span className="font-bold">+</span>
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="p-2.5 rounded-lg bg-rose-50/70 border border-rose-200">
                        <span className="font-semibold text-rose-900 block mb-1">
                          Đặc điểm phủ định / Loại trừ (-):
                        </span>
                        {currentStudentCase.merged_profile.excluded_features.length === 0 ? (
                          <span className="text-slate-500 italic">Chưa có thông tin loại trừ</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {currentStudentCase.merged_profile.excluded_features.map((f, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded-full bg-white text-rose-700 border border-rose-300 font-semibold"
                              >
                                − Không {f}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Cột Phải: Thanh Kịch bản Nhanh + Khung Chat 2 Chiều + Thẻ Ký Nhận */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col min-h-[620px]">
              {/* Header Phiên Chat Sinh viên */}
              {currentStudentCase && (
                <>
                  <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                          {currentStudentCase.id}
                        </span>
                        <h2 className="text-base font-bold text-slate-900">
                          Cổng Tương Tác Sinh Viên: {currentStudentCase.student_name} (
                          {currentStudentCase.student_id})
                        </h2>
                        <CaseStatusBadge status={currentStudentCase.status} />
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Bạn có thể gửi nhiều tin nhắn liên tiếp để đính chính vị trí hoặc trả lời câu hỏi thẩm vấn từ Nhân viên trực quầy.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStaffCaseId(currentStudentCase.id);
                        setActiveTab('staff');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 transition cursor-pointer"
                    >
                      <span>Xem góc nhìn Nhân viên (Tab 3)</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Thanh Kịch Bản Test Nhanh (Quick Demo Prompts) */}
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 space-y-2">
                    {STUDENT_QUICK_SCENARIOS.map((group, gIdx) => (
                      <div key={gIdx} className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-slate-500 mr-1">
                          {group.group}:
                        </span>
                        {group.prompts.map((p, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            disabled={currentStudentCase.status === 'RETURNED'}
                            onClick={() => handleSendStudentMessage(p.text)}
                            title={p.text}
                            className="text-xs px-2.5 py-1 rounded-full bg-white hover:bg-indigo-600 hover:text-white text-slate-700 border border-slate-300 shadow-2xs transition disabled:opacity-40 cursor-pointer"
                          >
                            {p.badge}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Luồng Tin nhắn Hội thoại */}
                  <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[380px] bg-slate-50/40">
                    {currentStudentCase.messages.length === 0 ? (
                      <div className="h-52 flex flex-col items-center justify-center text-center text-slate-400 px-4">
                        <MessageSquare className="w-10 h-10 mb-2 text-slate-300" />
                        <p className="text-sm font-medium text-slate-600">
                          Bắt đầu phiên báo mất đồ
                        </p>
                        <p className="text-xs max-w-md mt-1">
                          Bấm lần lượt các nút kịch bản phía trên (Tin 1 → Tin 2) hoặc tự gõ bất kỳ món đồ nào bạn bị thất lạc vào ô chat bên dưới.
                        </p>
                      </div>
                    ) : (
                      currentStudentCase.messages.map((m) => {
                        if (m.sender === 'system') {
                          return (
                            <div
                              key={m.id}
                              className="mx-auto max-w-xl p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 text-center font-medium"
                            >
                              {m.text}
                            </div>
                          );
                        }
                        const isStudent = m.sender === 'student';
                        return (
                          <div
                            key={m.id}
                            className={`flex ${isStudent ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs ${
                                isStudent
                                  ? 'bg-indigo-600 text-white rounded-br-xs'
                                  : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                              }`}
                            >
                              <div
                                className={`text-[11px] font-semibold mb-0.5 ${
                                  isStudent ? 'text-indigo-200' : 'text-indigo-600'
                                }`}
                              >
                                {isStudent
                                  ? `${currentStudentCase.student_name} (Sinh viên)`
                                  : 'Nhân viên Quầy Đồ Thất Lạc'}
                              </div>
                              <p className="leading-relaxed">{m.text}</p>
                              <div
                                className={`text-[10px] mt-1 text-right ${
                                  isStudent ? 'text-indigo-200' : 'text-slate-400'
                                }`}
                              >
                                {m.time}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}

                    {/* THẺ ĐỀ XUẤT BÀN GIAO (BẢO MẬT THÔNG TIN - KHÔNG LỘ ĐẶC ĐIỂM ẨN CHƯA XÁC MINH) */}
                    {currentStudentCase.pending_offer &&
                      currentStudentCase.status === 'PENDING_CONFIRM' && (
                        <div className="my-3 p-4 rounded-2xl bg-gradient-to-br from-purple-50 via-white to-indigo-50 border-2 border-purple-300 shadow-sm">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <FileCheck2 className="w-5 h-5 text-purple-700" />
                              <h4 className="text-sm font-bold text-purple-950">
                                Thẻ Đề Xuất Xác Nhận &amp; Bàn Giao Vật Phẩm
                              </h4>
                            </div>
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
                              Độ khớp: {currentStudentCase.pending_offer.match_score}%
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs my-3">
                            <div className="p-2.5 rounded-xl bg-white border border-purple-100">
                              <span className="text-slate-500 block">Mã &amp; Tên vật phẩm</span>
                              <span className="font-bold text-slate-900 text-sm">
                                {currentStudentCase.pending_offer.item_id} —{' '}
                                {currentStudentCase.pending_offer.item_name}
                              </span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-white border border-purple-100">
                              <span className="text-slate-500 block">Màu sắc ghi nhận</span>
                              <span className="font-bold text-slate-900 text-sm">
                                {currentStudentCase.pending_offer.color}
                              </span>
                            </div>
                            <div className="p-2.5 rounded-xl bg-white border border-purple-100">
                              <span className="text-slate-500 block">Cụm khu vực tìm thấy</span>
                              <span className="font-bold text-slate-900 text-sm">
                                {currentStudentCase.pending_offer.general_location}
                              </span>
                            </div>
                          </div>

                          <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 mb-3">
                            <span className="font-bold block mb-0.5">
                              Lời khai đặc điểm của bạn đã được xác minh:
                            </span>
                            <span>
                              &ldquo;{currentStudentCase.pending_offer.student_verified_statement}&rdquo;
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              finalizeHandover({
                                caseObj: currentStudentCase,
                                itemId: currentStudentCase.pending_offer.item_id,
                                matchScore: currentStudentCase.pending_offer.match_score,
                                methodLabel: 'Ký nhận 2 chiều qua Cổng SV',
                                verificationNote:
                                  currentStudentCase.pending_offer.student_verified_statement,
                              })
                            }
                            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Xác nhận đây chính xác là đồ của tôi &amp; Ký nhận</span>
                          </button>
                        </div>
                      )}

                    <div ref={studentChatEndRef} />
                  </div>

                  {/* Ô Gõ Chat Tự Do 100% */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendStudentMessage();
                    }}
                    className="p-3.5 border-t border-slate-200 bg-white rounded-b-2xl flex items-center gap-2"
                  >
                    <input
                      type="text"
                      disabled={currentStudentCase.status === 'RETURNED'}
                      value={studentChatInput}
                      onChange={(e) => setStudentChatInput(e.target.value)}
                      placeholder={
                        currentStudentCase.status === 'RETURNED'
                          ? 'Hồ sơ đã hoàn trả thành công.'
                          : 'Nhập tin nhắn báo mất, bổ sung vị trí hoặc trả lời đặc điểm (gõ tự do 100%)...'
                      }
                      className="flex-1 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 px-3.5 py-2.5 text-sm outline-none disabled:bg-slate-100"
                    />
                    <button
                      type="submit"
                      disabled={
                        !studentChatInput.trim() || currentStudentCase.status === 'RETURNED'
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold transition cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Gửi tin</span>
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 3: NHÂN VIÊN TRỰC QUẦY (STAFF WORKSPACE - BỐ CỤC 3 CỘT)
        =================================================================== */}
        {activeTab === 'staff' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* ---------------------------------------------------------------
                CỘT 1 (TRÁI - 3 cols): DANH SÁCH HỒ SƠ & MERGED PROFILE
            --------------------------------------------------------------- */}
            <div className="lg:col-span-3 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Inbox className="w-4 h-4 text-indigo-600" />
                    <span>Danh sách Hồ sơ Báo mất</span>
                  </h2>
                  <span className="text-xs font-semibold text-slate-500">
                    {cases.length} hồ sơ
                  </span>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {cases.map((c) => {
                    const isSelected = c.id === currentStaffCase?.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedStaffCaseId(c.id);
                          setSelectedStudentCaseId(c.id);
                        }}
                        className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-50 border-indigo-400 ring-1 ring-indigo-300'
                            : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-mono font-bold text-xs text-indigo-700">
                            {c.id}
                          </span>
                          <CaseStatusBadge status={c.status} />
                        </div>
                        <div className="text-sm font-semibold text-slate-900 mt-1">
                          {c.student_name}
                        </div>
                        <div className="text-xs text-slate-500">MSSV: {c.student_id}</div>
                        {c.reverse_match_alert && (
                          <div className="mt-1.5 px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[11px] font-bold">
                            ⚡ Quét ngược khớp {c.reverse_match_alert.itemId} (
                            {c.reverse_match_alert.score}%)
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Thẻ Hồ sơ Đã Trừu tượng hóa (Merged Profile) */}
              {currentStaffCase && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm font-bold text-slate-900">
                      Hồ sơ Đã Trừu tượng hóa
                    </h3>
                    <CTInsightBadge
                      pillarKey="abstraction"
                      label="Vector Hồ sơ"
                      onOpenInsight={setCtDrawerPillar}
                    />
                  </div>

                  {!currentStaffCase.merged_profile?.item_name ? (
                    <div className="p-4 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500 text-center">
                      Sinh viên chưa gửi mô tả vật phẩm. Hãy sang Tab 2 gửi thử tin nhắn báo mất!
                    </div>
                  ) : (
                    <div className="space-y-2.5 text-xs">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between items-center">
                        <span className="text-slate-500">Vật phẩm cần tìm:</span>
                        <span className="font-bold text-slate-900 text-sm">
                          {currentStaffCase.merged_profile.item_name}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between items-center">
                        <span className="text-slate-500">Màu sắc khai báo:</span>
                        <span className="font-bold text-slate-900">
                          {currentStaffCase.merged_profile.color || 'Chưa rõ'}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-lg bg-indigo-50/70 border border-indigo-200">
                        <span className="font-semibold text-indigo-900 block mb-1">
                          Tập hợp vị trí nghi vấn (OR):
                        </span>
                        {currentStaffCase.merged_profile.suspected_locations.length === 0 ? (
                          <span className="text-slate-400 italic">Chưa cung cấp</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {currentStaffCase.merged_profile.suspected_locations.map(
                              (loc, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded-full bg-white text-indigo-700 border border-indigo-200 font-semibold"
                                >
                                  {idx > 0 ? `OR ${loc}` : loc}
                                </span>
                              )
                            )}
                          </div>
                        )}
                      </div>

                      <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
                        <span className="font-semibold text-emerald-900 block mb-1">
                          Đặc điểm đã khai (+):
                        </span>
                        {currentStaffCase.merged_profile.confirmed_features.length === 0 ? (
                          <span className="text-slate-400 italic">Chưa có</span>
                        ) : (
                          <ul className="space-y-1 text-emerald-800 font-medium">
                            {currentStaffCase.merged_profile.confirmed_features.map((f, idx) => (
                              <li key={idx}>+ {f}</li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="p-2.5 rounded-lg bg-rose-50/70 border border-rose-200">
                        <span className="font-semibold text-rose-900 block mb-1">
                          Đặc điểm phủ định (-):
                        </span>
                        {currentStaffCase.merged_profile.excluded_features.length === 0 ? (
                          <span className="text-slate-400 italic">Chưa có</span>
                        ) : (
                          <ul className="space-y-1 text-rose-800 font-medium">
                            {currentStaffCase.merged_profile.excluded_features.map((f, idx) => (
                              <li key={idx}>− Không {f}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ---------------------------------------------------------------
                CỘT 2 (GIỮA - 5 cols): BỘ MÁY ĐỐI CHIẾU ĐA TẦNG & XUNG ĐỘT
            --------------------------------------------------------------- */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4">
                <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Network className="w-5 h-5 text-indigo-600" />
                      <span>Bộ máy Đối chiếu Đa tầng &amp; Phân tích Xung đột</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Trọng số: Loại (+40) • Màu (+20) • Không gian (+25) • Xác minh (+15) • Mâu thuẫn (-35)
                    </p>
                  </div>
                  <CTInsightBadge
                    pillarKey="algorithm"
                    label="Chấm điểm Động"
                    onOpenInsight={setCtDrawerPillar}
                  />
                </div>

                {/* Nút Tạo Câu hỏi Mở Tổng quát */}
                {currentStaffCase &&
                  currentStaffCase.status !== 'RETURNED' &&
                  staffAnalysis?.relevantCandidates?.length > 0 && (
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-indigo-50/80 border border-indigo-200">
                      <div className="text-xs text-indigo-900">
                        <span className="font-bold">Thẩm vấn Bất đối xứng:</span> Soạn câu hỏi mở theo chiều thuộc tính, cam kết 0% lộ đáp án gốc.
                      </div>
                      <button
                        type="button"
                        disabled={isGeneratingQuestion}
                        onClick={handleGenerateOpenQuestion}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer shrink-0"
                      >
                        {isGeneratingQuestion ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Đang sinh câu hỏi...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>AI Tạo Câu Hỏi Xác Minh Mở</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                {/* HỘP CẢNH BÁO ĐA ỨNG VIÊN TRÙNG LẶP (AMBIGUOUS CANDIDATES SIDE-BY-SIDE) */}
                {currentStaffCase?.status !== 'RETURNED' &&
                  staffAnalysis?.ambiguousCandidates?.length >= 2 && (
                    <div className="mb-4 p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 shadow-2xs">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <h3 className="text-xs sm:text-sm font-bold text-amber-950">
                              Phát hiện đa ứng viên trùng lặp - Cần tương tác hai chiều để phân tách!
                            </h3>
                            <p className="text-xs text-amber-800 mt-0.5">
                              Có {staffAnalysis.ambiguousCandidates.length} vật phẩm đạt điểm cao tương đương. Hệ thống đã đặt cạnh nhau và tô cam điểm dị biệt để Nhân viên đặt câu hỏi mở:
                            </p>
                          </div>
                        </div>
                        <CTInsightBadge
                          pillarKey="pattern"
                          label="Điểm dị biệt"
                          onOpenInsight={setCtDrawerPillar}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
                        {staffAnalysis.ambiguousCandidates.map((cand) => (
                          <div
                            key={cand.item.id}
                            className="p-3 rounded-xl bg-white border border-amber-300 shadow-2xs"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-mono text-xs font-bold text-indigo-700">
                                {cand.item.id} • {cand.item.item_name}
                              </span>
                              <span className="text-xs font-extrabold text-amber-700">
                                {cand.score}%
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 mb-1.5">
                              Nhặt tại: <strong className="text-slate-700">{cand.item.location}</strong>
                            </div>
                            <div className="p-2 rounded-lg bg-orange-100/90 border border-orange-300">
                              <span className="inline-block text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-orange-600 text-white mb-1">
                                Chiều khác biệt: {cand.item.feature_dimension}
                              </span>
                              <p className="text-xs font-bold text-orange-950">
                                {cand.item.distinctive_features}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* DANH SÁCH THẺ ỨNG VIÊN */}
                {!currentStaffCase?.merged_profile?.item_name ? (
                  <div className="py-12 px-4 text-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60">
                    <Search className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-600">
                      Đang chờ dữ liệu đầu vào từ Hồ sơ Báo mất
                    </p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      Khi sinh viên nhắn tin ở Tab 2, bộ máy đối chiếu sẽ tự động chấm điểm tất cả {storageCount} vật phẩm đang lưu kho theo thời gian thực.
                    </p>
                  </div>
                ) : currentStaffCase.status === 'RETURNED' ? (
                  <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                    <h4 className="text-sm font-bold text-emerald-900">
                      Hồ sơ này đã hoàn tất trao trả vật phẩm
                    </h4>
                    <p className="text-xs text-emerald-700 mt-1">
                      Vật phẩm đã bàn giao tự động chuyển sang trạng thái RETURNED và rút khỏi danh sách ứng viên để tránh gây nhiễu cho các vụ việc tiếp theo.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {staffAnalysis?.relevantCandidates.length === 0 ? (
                      <div className="p-5 rounded-xl bg-rose-50/70 border border-rose-200 text-center">
                        <ShieldAlert className="w-8 h-8 text-rose-500 mx-auto mb-1.5" />
                        <p className="text-sm font-bold text-rose-900">
                          Không có vật phẩm &ldquo;{currentStaffCase.merged_profile.item_name}&rdquo; nào trong kho hiện tại
                        </p>
                        <p className="text-xs text-rose-700 mt-1">
                          Hãy sử dụng nút Đưa vào Hàng đợi chờ bên dưới để hệ thống tự động Quét ngược khi có người nhặt được.
                        </p>
                      </div>
                    ) : (
                      staffAnalysis.relevantCandidates.map((cand) => {
                        const barColor =
                          cand.hasConflict
                            ? 'bg-rose-500'
                            : cand.score >= 85
                            ? 'bg-emerald-600'
                            : cand.score >= 60
                            ? 'bg-indigo-600'
                            : 'bg-amber-500';

                        return (
                          <div
                            key={cand.item.id}
                            className={`p-4 rounded-xl border transition ${
                              cand.isFeatureVerified
                                ? 'bg-emerald-50/40 border-emerald-400 ring-1 ring-emerald-300'
                                : cand.hasConflict
                                ? 'bg-rose-50/30 border-rose-200 opacity-85'
                                : 'bg-white border-slate-200 hover:border-indigo-300'
                            }`}
                          >
                            {/* Dòng tiêu đề + Thanh % Độ khớp */}
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                                  {cand.item.id}
                                </span>
                                <h4 className="font-bold text-sm text-slate-900">
                                  {cand.item.item_name}
                                </h4>
                                <span className="text-xs text-slate-500">
                                  ({cand.item.color} • {cand.item.location})
                                </span>
                              </div>
                              <span
                                className={`text-sm font-extrabold ${
                                  cand.hasConflict
                                    ? 'text-rose-600'
                                    : cand.score >= 85
                                    ? 'text-emerald-700'
                                    : 'text-indigo-700'
                                }`}
                              >
                                {cand.score}% Match
                              </span>
                            </div>

                            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mb-3">
                              <div
                                className={`h-full transition-all duration-500 ${barColor}`}
                                style={{ width: `${cand.score}%` }}
                              />
                            </div>

                            {/* Các Tag Thuộc tính Trùng khớp (Xanh lá) & Xung đột (Đỏ) */}
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              {cand.matchedTags.map((t, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200"
                                >
                                  <Check className="w-3 h-3" />
                                  {t.label}
                                </span>
                              ))}
                              {cand.conflictTags.map((t, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-rose-100 text-rose-800 border border-rose-200"
                                >
                                  <X className="w-3 h-3" />
                                  {t.label}
                                </span>
                              ))}
                            </div>

                            {/* Đặc điểm nhận dạng ẩn mở khóa riêng cho Nhân viên */}
                            <div className="p-2.5 rounded-lg bg-amber-50/90 border border-amber-200 text-xs mb-3">
                              <div className="flex items-center justify-between gap-2 mb-0.5">
                                <span className="font-bold text-amber-900 flex items-center gap-1">
                                  <Unlock className="w-3.5 h-3.5 text-amber-700" />
                                  Đặc điểm xác minh ẩn (Chỉ Staff thấy):
                                </span>
                                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-orange-100 text-orange-800">
                                  {cand.item.feature_dimension}
                                </span>
                              </div>
                              <p className="font-semibold text-orange-950">
                                {cand.item.distinctive_features}
                              </p>
                            </div>

                            {/* 2 Nút Hành Động Bàn Giao trên từng thẻ ứng viên */}
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => initiateProposalToStudent(cand, false)}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>Gửi đề xuất trả món này</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDirectHandoverDialog({
                                    caseObj: currentStaffCase,
                                    candidateResult: cand,
                                    note: 'Đối chiếu trực tiếp thẻ SV và đặc điểm vật phẩm tại quầy',
                                  })
                                }
                                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300 text-xs font-semibold transition cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Chốt bàn giao trực tiếp</span>
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}

                    {/* ĐIỀU KIỆN DỪNG NHÁNH PHỦ ĐỊNH: ĐƯA VÀO HÀNG ĐỢI CHỜ */}
                    <div
                      className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                        staffAnalysis?.noViableCandidate
                          ? 'bg-rose-50 border-rose-300 ring-1 ring-rose-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="text-xs max-w-md">
                        <span className="font-bold text-slate-900 block">
                          Điều kiện dừng Nhánh phủ định (Waiting Queue):
                        </span>
                        <span className="text-slate-600">
                          Khi đặc điểm sinh viên mô tả mâu thuẫn với toàn bộ ứng viên hiện có, đưa vào hàng đợi để tự động Quét ngược khi có đồ mới.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleMoveCaseToWaitingQueue}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-2xs transition cursor-pointer shrink-0"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Đánh dấu: Chưa có món khớp trong kho (Đưa vào Hàng đợi chờ)</span>
                      </button>
                    </div>

                    {/* Nhóm vật phẩm khác loại đã được lọc xuống dưới */}
                    {staffAnalysis?.unrelatedItems?.length > 0 && (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setShowUnrelatedItems(!showUnrelatedItems)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200/70 text-xs font-semibold text-slate-600 transition cursor-pointer"
                        >
                          <span>
                            Đã lọc bỏ {staffAnalysis.unrelatedItems.length} vật phẩm khác chủng loại trong kho (0% Match)
                          </span>
                          {showUnrelatedItems ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                        {showUnrelatedItems && (
                          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {staffAnalysis.unrelatedItems.map((u) => (
                              <div
                                key={u.id}
                                className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-500"
                              >
                                <span className="font-mono font-bold text-slate-700">{u.id}</span>:{' '}
                                {u.item_name} ({u.color}) — {u.location}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* ---------------------------------------------------------------
                CỘT 3 (PHẢI - 4 cols): CHAT THẨM VẤN 2 CHIỀU & NHẬT KÝ SUY LUẬN
            --------------------------------------------------------------- */}
            <div className="lg:col-span-4 space-y-4">
              {/* Hộp Trạng thái Suy luận Thuật toán */}
              {staffAnalysis && (
                <div
                  className={`rounded-2xl border p-4 shadow-2xs ${
                    staffAnalysis.reasoningState.tone === 'success'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : staffAnalysis.reasoningState.tone === 'warning'
                      ? 'bg-amber-50 border-amber-300 text-amber-950'
                      : staffAnalysis.reasoningState.tone === 'danger'
                      ? 'bg-rose-50 border-rose-300 text-rose-950'
                      : 'bg-indigo-50/70 border-indigo-200 text-indigo-950'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                      <Cpu className="w-4 h-4" />
                      Trạng thái Suy luận Thuật toán
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold">
                    {staffAnalysis.reasoningState.title}
                  </div>
                  <p className="text-xs mt-1 opacity-90 leading-relaxed">
                    {staffAnalysis.reasoningState.explanation}
                  </p>
                </div>
              )}

              {/* Khung Chat Thẩm Vấn Hai Chiều (Đồng bộ tức thời với Tab 2) */}
              {currentStaffCase && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col h-[500px]">
                  <div className="p-3.5 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Thẩm vấn Hai chiều: {currentStaffCase.student_name}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Đồng bộ thời gian thực với Cổng Sinh viên (Tab 2)
                      </p>
                    </div>
                    <CaseStatusBadge status={currentStaffCase.status} />
                  </div>

                  <div className="flex-1 p-3.5 space-y-2.5 overflow-y-auto bg-slate-50/50">
                    {currentStaffCase.messages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-400 px-4">
                        <MessageSquare className="w-8 h-8 text-slate-300 mb-1.5" />
                        <span>Chưa có tin nhắn trong hồ sơ này.</span>
                      </div>
                    ) : (
                      currentStaffCase.messages.map((m) => {
                        if (m.sender === 'system') {
                          return (
                            <div
                              key={m.id}
                              className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-900 text-center font-medium"
                            >
                              {m.text}
                            </div>
                          );
                        }
                        const isStaff = m.sender === 'staff';
                        return (
                          <div
                            key={m.id}
                            className={`flex ${isStaff ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-2xs ${
                                isStaff
                                  ? 'bg-slate-900 text-white rounded-br-xs'
                                  : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                              }`}
                            >
                              <div
                                className={`text-[10px] font-bold mb-0.5 ${
                                  isStaff ? 'text-indigo-300' : 'text-indigo-600'
                                }`}
                              >
                                {isStaff
                                  ? 'Nhân viên trực quầy'
                                  : `SV: ${currentStaffCase.student_name}`}
                              </div>
                              <p>{m.text}</p>
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={staffChatEndRef} />
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendStaffMessage();
                    }}
                    className="p-3 border-t border-slate-200 bg-white rounded-b-2xl space-y-2"
                  >
                    <textarea
                      rows={3}
                      disabled={currentStaffCase.status === 'RETURNED'}
                      value={staffChatInput}
                      onChange={(e) => setStaffChatInput(e.target.value)}
                      placeholder="Nhập câu hỏi xác minh mở hoặc bấm nút 'AI Tạo Câu Hỏi Xác Minh Mở' ở Cột 2..."
                      className="w-full rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-2.5 text-xs outline-none resize-none disabled:bg-slate-100"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStudentCaseId(currentStaffCase.id);
                          setActiveTab('student');
                        }}
                        className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                      >
                        ← Chuyển sang Tab 2 đóng vai SV trả lời
                      </button>
                      <button
                        type="submit"
                        disabled={
                          !staffChatInput.trim() || currentStaffCase.status === 'RETURNED'
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold transition cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Gửi cho Sinh viên</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 4: LỊCH SỬ BÀN GIAO (HANDOVER AUDIT LOG)
        =================================================================== */}
        {activeTab === 'history' && (
          <div className="space-y-5">
            {/* Thẻ Thống kê Tổng quan */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                <span className="text-xs font-semibold text-slate-500">Tổng biên bản hoàn trả</span>
                <div className="text-2xl font-extrabold text-slate-900 mt-1">
                  {handovers.length}
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                <span className="text-xs font-semibold text-slate-500">
                  Độ khớp trung bình lúc trả
                </span>
                <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                  {handovers.length > 0
                    ? `${Math.round(
                        handovers.reduce((acc, h) => acc + (h.match_score || 0), 0) /
                          handovers.length
                      )}%`
                    : '—'}
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                <span className="text-xs font-semibold text-slate-500">
                  Vật phẩm còn lưu kho
                </span>
                <div className="text-2xl font-extrabold text-indigo-600 mt-1">
                  {storageCount}
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                <span className="text-xs font-semibold text-slate-500">
                  Hồ sơ đang chờ đồ mới
                </span>
                <div className="text-2xl font-extrabold text-amber-600 mt-1">
                  {cases.filter((c) => c.status === 'WAITING_MATCH').length}
                </div>
              </div>
            </div>

            {/* Bảng Lịch sử Bàn giao */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <ClipboardCheck className="w-5 h-5 text-emerald-600" />
                    <span>Sổ Biên Bản Bàn Giao Đồ Thất Lạc (Handover Audit Log)</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Lưu vết minh bạch toàn bộ vật phẩm đã xác minh và hoàn trả thành công (Đã ẩn tự động khỏi bộ đối chiếu Tab 3).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      placeholder="Tìm mã BB, mã món, tên SV, MSSV..."
                      className="pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs outline-none focus:border-indigo-500 w-64"
                    />
                  </div>
                  <select
                    value={historyMethodFilter}
                    onChange={(e) => setHistoryMethodFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white outline-none focus:border-indigo-500"
                  >
                    <option value="ALL">Mọi phương thức xác nhận</option>
                    <option value="Ký nhận 2 chiều qua Cổng SV">Ký nhận 2 chiều qua Cổng SV</option>
                    <option value="Chốt bàn giao trực tiếp tại quầy">
                      Chốt bàn giao trực tiếp tại quầy
                    </option>
                  </select>
                </div>
              </div>

              {filteredHandovers.length === 0 ? (
                <div className="py-14 px-4 text-center">
                  <ClipboardCheck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-600">
                    Chưa có biên bản bàn giao nào
                  </p>
                  <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                    Hãy thực hiện quy trình đối chiếu ở Tab 2 &amp; Tab 3 để gửi đề xuất hoặc chốt bàn giao — biên bản hoàn chỉnh sẽ được ghi nhận tại đây.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-b border-slate-200">
                        <th className="py-3 px-4 font-semibold">Mã biên bản</th>
                        <th className="py-3 px-4 font-semibold">Mã món đồ</th>
                        <th className="py-3 px-4 font-semibold">Vật phẩm &amp; Đặc điểm gốc</th>
                        <th className="py-3 px-4 font-semibold">Người nhận (Họ tên &amp; MSSV)</th>
                        <th className="py-3 px-4 font-semibold">Độ khớp</th>
                        <th className="py-3 px-4 font-semibold">Phương thức xác nhận</th>
                        <th className="py-3 px-4 font-semibold">Thời gian bàn giao</th>
                        <th className="py-3 px-4 font-semibold">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredHandovers.map((h) => (
                        <tr key={h.receipt_id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3.5 px-4 font-mono text-xs font-bold text-slate-900">
                            {h.receipt_id}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs font-bold text-indigo-700">
                            {h.item_id}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-900">
                              {h.item_name} ({h.color}) — <span className="text-xs font-normal text-slate-500">{h.original_location}</span>
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5">
                              Đặc điểm gốc: {h.distinctive_features}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-900">{h.student_name}</div>
                            <div className="text-xs text-slate-500">MSSV: {h.student_id}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                              {h.match_score}%
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-700 font-medium">
                            {h.verification_method}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500">
                            {h.handover_time}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              RETURNED - Đã hoàn trả
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* =====================================================================
          MODAL 1: CÀI ĐẶT API & TEST KẾT NỐI 12 GIÂY
      ===================================================================== */}
      {showApiModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Cài đặt AI API &amp; Chế độ Dự phòng Nội bộ
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowApiModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <strong>Cơ chế Không Bao Giờ Crash:</strong> Ngay cả khi không nhập API Key hoặc API lỗi / hết hạn mức / quá 12 giây, hệ thống tự động chuyển mượt sang <strong>Bộ xử lý Ngữ nghĩa Nội bộ Tổng quát</strong>.
              </div>

              {/* Nhà cung cấp */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  1. Nhà cung cấp (Provider)
                </label>
                <select
                  value={apiDraft.provider}
                  onChange={(e) =>
                    setApiDraft({ ...apiDraft, provider: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white outline-none focus:border-indigo-500"
                >
                  <option value="gemini">Google Gemini API (REST v1beta)</option>
                  <option value="openai">OpenAI / Custom Endpoint (Chat Completions)</option>
                </select>
              </div>

              {/* Base URL nếu chọn OpenAI / Custom */}
              {apiDraft.provider === 'openai' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Base URL (Endpoint)
                  </label>
                  <input
                    type="text"
                    value={apiDraft.openaiBaseUrl}
                    onChange={(e) =>
                      setApiDraft({ ...apiDraft, openaiBaseUrl: e.target.value })
                    }
                    placeholder="https://api.openai.com/v1/chat/completions"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {/* API Key ẩn/hiện */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  2. API Key
                </label>
                <div className="relative">
                  <input
                    type={showApiKeyPlain ? 'text' : 'password'}
                    value={apiDraft.apiKey}
                    onChange={(e) =>
                      setApiDraft({ ...apiDraft, apiKey: e.target.value })
                    }
                    placeholder="Nhập API Key (để trống nếu muốn dùng Thuật toán Nội bộ)..."
                    className="w-full rounded-xl border border-slate-300 pl-3 pr-10 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKeyPlain(!showApiKeyPlain)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showApiKeyPlain ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Model Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  3. Model Name
                </label>
                {apiDraft.provider === 'gemini' ? (
                  <input
                    type="text"
                    value={apiDraft.geminiModel}
                    onChange={(e) =>
                      setApiDraft({ ...apiDraft, geminiModel: e.target.value })
                    }
                    placeholder="gemini-2.5-flash"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                ) : (
                  <input
                    type="text"
                    value={apiDraft.openaiModel}
                    onChange={(e) =>
                      setApiDraft({ ...apiDraft, openaiModel: e.target.value })
                    }
                    placeholder="gpt-4o-mini"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                )}
              </div>

              {/* Công tắc sử dụng API */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={apiDraft.useApiWhenAvailable}
                  onChange={(e) =>
                    setApiDraft({ ...apiDraft, useApiWhenAvailable: e.target.checked })
                  }
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-xs font-medium text-slate-700">
                  Ưu tiên gọi AI API khi đã nhập Key (Tự động fallback nội bộ nếu lỗi)
                </span>
              </label>

              {/* Nút Test Kết nối API (12s timeout) */}
              <div>
                <button
                  type="button"
                  disabled={isTestingApi}
                  onClick={handleTestApiConnection}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-semibold transition cursor-pointer"
                >
                  {isTestingApi ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang kiểm tra kết nối (Timeout 12s)...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      <span>Test kết nối API</span>
                    </>
                  )}
                </button>

                {apiTestResult && (
                  <div
                    className={`mt-2.5 p-3 rounded-xl text-xs border ${
                      apiTestResult.ok
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    {apiTestResult.msg}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowApiModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70 cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleSaveApiConfig}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Lưu cấu hình
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: TẠO YÊU CẦU BÁO MẤT MỚI (TAB 2)
      ===================================================================== */}
      {showNewCaseModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateNewCase}
            className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden"
          >
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-indigo-600" />
                <span>Tạo Hồ Sơ Báo Mất Mới</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowNewCaseModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <span className="text-xs font-semibold text-slate-500 block mb-1.5">
                  Gợi ý điền nhanh sinh viên mẫu:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { name: 'Nguyễn Văn A', id: '25127001' },
                    { name: 'Trần Minh Thư', id: '25127089' },
                    { name: 'Lê Quốc Bảo', id: '25127142' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setNewStudentName(s.name);
                        setNewStudentMssv(s.id);
                      }}
                      className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 cursor-pointer"
                    >
                      {s.name} - {s.id}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Họ và tên sinh viên
                </label>
                <input
                  type="text"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn A"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mã số sinh viên (MSSV)
                </label>
                <input
                  type="text"
                  value={newStudentMssv}
                  onChange={(e) => setNewStudentMssv(e.target.value)}
                  placeholder="Ví dụ: 25127001"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewCaseModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Khởi tạo phiên báo mất
              </button>
            </div>
          </form>
        </div>
      )}

      {/* =====================================================================
          MODAL 3: CẢNH BÁO CHƯA XÁC MINH ĐẶC ĐIỂM ẨN KHI GỬI ĐỀ XUẤT TRẢ ĐỒ
      ===================================================================== */}
      {unverifiedConfirmDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-amber-300 shadow-xl max-w-md w-full p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Cảnh báo: Đặc điểm ẩn chưa được xác minh!
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Sinh viên <strong>{unverifiedConfirmDialog.caseObj.student_name}</strong> chưa mô tả trúng đặc điểm nhận dạng ẩn của{' '}
                  <strong>{unverifiedConfirmDialog.candidateResult.item.id}</strong> (
                  <em>{unverifiedConfirmDialog.candidateResult.item.feature_dimension}</em>).
                </p>
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mt-2.5">
                  Khuyến nghị: Hãy bấm <strong>&ldquo;AI Tạo Câu Hỏi Xác Minh Mở&rdquo;</strong> để hỏi sinh viên trước nhằm tránh trả nhầm đồ hoặc lộ thông tin!
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setUnverifiedConfirmDialog(null);
                  handleGenerateOpenQuestion();
                }}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Tạo câu hỏi xác minh trước (Khuyên dùng)
              </button>
              <button
                type="button"
                onClick={() =>
                  initiateProposalToStudent(unverifiedConfirmDialog.candidateResult, true)
                }
                className="px-3 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
              >
                Vẫn gửi đề xuất
              </button>
              <button
                type="button"
                onClick={() => setUnverifiedConfirmDialog(null)}
                className="px-2.5 py-2 rounded-xl text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 4: CHỐT BÀN GIAO TRỰC TIẾP TẠI QUẦY
      ===================================================================== */}
      {directHandoverDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-5">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Chốt Bàn Giao Trực Tiếp Tại Quầy</span>
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Xác nhận trao trả <strong>{directHandoverDialog.candidateResult.item.id}</strong> (
              {directHandoverDialog.candidateResult.item.item_name}) cho sinh viên{' '}
              <strong>{directHandoverDialog.caseObj.student_name}</strong> (
              {directHandoverDialog.caseObj.student_id}).
            </p>

            <div className="mt-3">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Ghi chú kiểm tra thực tế tại quầy
              </label>
              <input
                type="text"
                value={directHandoverDialog.note}
                onChange={(e) =>
                  setDirectHandoverDialog({ ...directHandoverDialog, note: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500"
              />
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDirectHandoverDialog(null)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() =>
                  finalizeHandover({
                    caseObj: directHandoverDialog.caseObj,
                    itemId: directHandoverDialog.candidateResult.item.id,
                    matchScore: directHandoverDialog.candidateResult.score,
                    methodLabel: 'Chốt bàn giao trực tiếp tại quầy',
                    verificationNote: directHandoverDialog.note,
                  })
                }
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                Xác nhận &amp; Lập biên bản bàn giao
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          DRAWER GIÁO DỤC: CẨM NANG 4 TRỤ CỘT TƯ DUY TÍNH TOÁN (CT INSIGHTS)
      ===================================================================== */}
      {ctDrawerPillar && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="p-5 bg-gradient-to-r from-indigo-700 to-violet-700 text-white flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">
                  Computational Thinking &amp; Asymmetric Verification
                </span>
                <h2 className="text-lg font-bold mt-0.5">
                  Cẩm Nang Tư Duy Tính Toán Trong Hệ Thống
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCtDrawerPillar(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Thanh chọn nhanh trụ cột trong Drawer */}
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCtDrawerPillar('overview')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  ctDrawerPillar === 'overview'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                Tổng quan Mô hình
              </button>
              {Object.values(CT_INSIGHTS).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setCtDrawerPillar(p.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    ctDrawerPillar === p.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {p.pillarVi}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
              {ctDrawerPillar === 'overview' ? (
                <>
                  <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200">
                    <h3 className="font-bold text-indigo-950 text-base mb-1">
                      Bài toán cốt lõi: Bất đối xứng thông tin &amp; Đa ứng viên trùng lặp
                    </h3>
                    <p className="text-xs text-indigo-900 leading-relaxed">
                      Trong thực tế học đường, người mất đồ thường nhớ mơ hồ vị trí (báo &ldquo;Thư viện&rdquo; thay vì &ldquo;Phòng đọc&rdquo;, hoặc nhắn bổ sung nhiều nơi), trong khi kho có nhiều món đồ phổ thông giống hệt nhau (cùng là bình nước xanh, tai nghe trắng). Nếu công khai toàn bộ ảnh chụp/đặc điểm lên mạng, kẻ gian sẽ đọc trước để nhận vơ. Hệ thống giải quyết triệt để bằng <strong>4 Trụ cột Tư duy tính toán</strong>:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {Object.values(CT_INSIGHTS).map((p) => (
                      <div
                        key={p.id}
                        onClick={() => setCtDrawerPillar(p.id)}
                        className="p-4 rounded-2xl border border-slate-200 hover:border-indigo-400 hover:shadow-xs transition cursor-pointer bg-white"
                      >
                        <div className="text-xs font-bold uppercase text-indigo-600">
                          {p.pillarEn}
                        </div>
                        <h4 className="font-bold text-slate-900 text-base mt-0.5">
                          {p.pillarVi}
                        </h4>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {p.summary}
                        </p>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 mt-3">
                          Xem cơ chế chi tiết <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                (() => {
                  const pillar = CT_INSIGHTS[ctDrawerPillar] || CT_INSIGHTS.decomposition;
                  return (
                    <div className="space-y-4">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                          {pillar.pillarEn}
                        </span>
                        <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                          {pillar.pillarVi}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">{pillar.summary}</p>
                      </div>

                      <div className="space-y-3">
                        {pillar.details.map((d, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-xl bg-slate-50 border border-slate-200"
                          >
                            <h4 className="font-bold text-slate-900 text-sm">{d.title}</h4>
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                              {d.desc}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                        <strong className="block mb-1">Minh họa trực tiếp trên ứng dụng:</strong>
                        <span>{pillar.liveExample}</span>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          HỆ THỐNG TOAST THÔNG BÁO GÓC MÀN HÌNH
      ===================================================================== */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => {
          const styles = {
            success: 'bg-white border-emerald-400 text-slate-900',
            warning: 'bg-white border-amber-400 text-slate-900',
            info: 'bg-white border-indigo-400 text-slate-900',
            reverse_match: 'bg-indigo-950 border-amber-400 text-white',
          }[t.type] || 'bg-white border-slate-300 text-slate-900';

          return (
            <div
              key={t.id}
              className={`pointer-events-auto rounded-2xl border-l-4 shadow-lg p-4 transition-all ${styles}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-xs font-bold">{t.title}</div>
                <button
                  type="button"
                  onClick={() => dismissToast(t.id)}
                  className="opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {t.message && (
                <p className="text-xs opacity-85 mt-1 leading-relaxed">{t.message}</p>
              )}
              {t.actionLabel && t.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    t.onAction();
                    dismissToast(t.id);
                  }}
                  className="mt-2.5 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition cursor-pointer"
                >
                  <span>{t.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
