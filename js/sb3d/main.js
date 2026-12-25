import { BookStage } from './engine.js?v=89';
import { LESSONS_TIN4 } from './lessons_tin4.js?v=61';
import { LESSONS_TIN3, LESSONS_TIN5 } from './lessons_tin35.js?v=61';
import { sound } from './sound.js?v=62';
import { initHome3DScene } from './home_3d.js?v=29';
import {
  RewardsStore,
  QUESTS,
  DESK_REWARDS,
  getMaxStars,
  getUnlockedPropIds,
  getTutorHintForContext
} from './rewards_store.js?v=61';
import { getRankCertificate } from './room_life_math.js?v=66';
import {
  filterBooks,
  pickDefaultActiveIndex,
  buildLessonIndex,
  searchCatalog,
  saveLastRead,
  loadLastRead,
  computeShelfTransform,
  computeBookProgress,
  syncStudyStreak,
  loadUserVotedBookIds,
  getBookVoteStatus,
  toggleBookVote,
  getNextRewardHint
} from './home_logic.js?v=66';

const rewardsStore = new RewardsStore();
const toastEl = document.getElementById('sb-toast');
let toastTimer = null;
function showToast(msg, duration = 3400) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), duration);
}
window.superbookShowToast = showToast;

const home3D = initHome3DScene(document.getElementById('home-3d-canvas'));

const shelfView = document.getElementById('shelf-view');
const readerView = document.getElementById('reader-view');
const bookInfoModal = document.getElementById('book-info-modal');
const settingsModal = document.getElementById('settings-modal');
const coverPrompt = document.getElementById('cover-prompt');
const hudTopLeft = document.getElementById('hud-top-left');
const hudTopRight = document.getElementById('hud-top-right');
const hudBottom = document.getElementById('hud-bottom');
const tocDrawer = document.getElementById('toc-drawer');
const tocList = document.getElementById('toc-list');
const modelControls = document.getElementById('model-controls');
const navLabel = document.getElementById('nav-label');
const statusTitle = document.getElementById('status-title');
const statusBody = document.getElementById('status-body');
const statusCard = document.getElementById('status-card');

const shelfTrack = document.getElementById('shelf-track');
const shelfTrackWrap = document.getElementById('shelf-track-wrap');
const captionTitle = document.getElementById('caption-title');
const captionSub = document.getElementById('caption-sub');
const captionMeta = document.getElementById('caption-meta');

// Full editorial bookshelf catalog using REAL Vietnamese textbook covers!
const BOOKS = [
  { id: 'am-nhac',    title: 'Âm nhạc',      sub: 'KẾT NỐI TRI THỨC / NGHỆ THUẬT', meta: 'SẮP RA MẮT · SÁCH 3D', group: 'xa-hoi',   icon: '♪',       bg: '#45356e', fg: '#f8fafc', footBg: '#322552', footFg: '#e2e8f0', coverImg: 'assets/covers/am_nhac.jpg', live: false },
  { id: 'tnxh',       title: 'Tự nhiên & XH',sub: 'KẾT NỐI TRI THỨC / TỰ NHIÊN',   meta: 'SẮP RA MẮT · SÁCH 3D', group: 'tu-nhien', icon: '🌿',      bg: '#eae6db', fg: '#2b593f', footBg: '#2f6848', footFg: '#f0fdf4', coverImg: 'assets/covers/tnxh.jpg', live: false },
  { id: 'my-thuat',   title: 'Mĩ thuật',     sub: 'KẾT NỐI TRI THỨC / NGHỆ THUẬT', meta: 'SẮP RA MẮT · SÁCH 3D', group: 'xa-hoi',   icon: '🎨',      bg: '#6b281c', fg: '#fef3c7', footBg: '#d9b589', footFg: '#3f1810', coverImg: 'assets/covers/my_thuat.jpg', live: false },
  { id: 'hdtn',       title: 'Hoạt động TN', sub: 'KẾT NỐI TRI THỨC / XÃ HỘI',     meta: 'SẮP RA MẮT · SÁCH 3D', group: 'xa-hoi',   icon: '★',       bg: '#326b87', fg: '#f8fafc', footBg: '#244e63', footFg: '#e0f2fe', coverImg: 'assets/covers/hdtn.jpg', live: false },
  { id: 'gdtc',       title: 'Thể chất',     sub: 'KẾT NỐI TRI THỨC / KỸ NĂNG',    meta: 'SẮP RA MẮT · SÁCH 3D', group: 'xa-hoi',   icon: '⚽',      bg: '#572b45', fg: '#fde68a', footBg: '#d4a96a', footFg: '#381629', coverImg: 'assets/covers/gdtc.jpg', live: false },
  { id: 'scratch',    title: 'Tự học Scratch',sub: 'LẬP TRÌNH TRỰC QUAN / TIN HỌC',meta: 'SẮP RA MẮT · SÁCH 3D', group: 'tin',      icon: '🐱',      bg: '#d4a338', fg: '#1e293b', footBg: '#234466', footFg: '#fef3c7', coverImg: 'assets/covers/scratch.jpg', live: false },
  { id: 'tin-hoc-3',  title: 'Tin học 3',    sub: 'KẾT NỐI TRI THỨC / TIN HỌC',    meta: '2 BÀI 3D · ĐÈN GIAO THÔNG & BÀN PHÍM 10 NGÓN', group: 'tin',      icon: '&lt;/&gt;',bg: '#1b3b5a', fg: '#f8fafc', footBg: '#1c8c82', footFg: '#ecfeff', coverImg: 'assets/pages/c3.png', spineHex: 0x1b3b5a, live: true },
  { id: 'cong-nghe',  title: 'Công nghệ',    sub: 'KẾT NỐI TRI THỨC / TỰ NHIÊN',   meta: 'SẮP RA MẮT · SÁCH 3D', group: 'tu-nhien', icon: '⚙',       bg: '#262b33', fg: '#f8fafc', footBg: '#c95e28', footFg: '#fff7ed', coverImg: 'assets/covers/cong_nghe.jpg', live: false },
  { id: 'toan-4',     title: 'Toán học',     sub: 'KẾT NỐI TRI THỨC / BẮT BUỘC',   meta: 'SẮP RA MẮT · SÁCH 3D', group: 'bat-buoc', icon: '∑',       bg: '#ebe7dc', fg: '#1e293b', footBg: '#1d4d7a', footFg: '#f8fafc', coverImg: 'assets/covers/toan.jpg', live: false },
  { id: 'tieng-viet', title: 'Tiếng Việt',   sub: 'KẾT NỐI TRI THỨC / BẮT BUỘC',   meta: 'SẮP RA MẮT · SÁCH 3D', group: 'bat-buoc', icon: '✎',       bg: '#30543b', fg: '#f5f0e1', footBg: '#213b29', footFg: '#d8e8dc', coverImg: 'assets/covers/tieng_viet.jpg', live: false },
  { id: 'tin-hoc-4',  title: 'Tin học 4',    sub: 'KẾT NỐI TRI THỨC / TIN HỌC',    meta: '5 BÀI 3D · PHÒNG SCRATCH 3.0 & GAME BẮT SAO', group: 'tin', icon: '&lt;/&gt;', bg: '#1f4e78', fg: '#ffffff', footBg: '#14837a', footFg: '#ffffff', coverImg: 'assets/pages/c4.png', spineHex: 0x16324f, live: true },
  { id: 'tin-hoc-5',  title: 'Tin học 5',    sub: 'KẾT NỐI TRI THỨC / TIN HỌC',    meta: '2 BÀI 3D · RÔ-BỐT MÊ CUNG & ĐỊA CẦU INTERNET', group: 'tin',      icon: '&lt;/&gt;',bg: '#134e4a', fg: '#f0fdfa', footBg: '#0f766e', footFg: '#ccfbf1', coverImg: 'assets/pages/c5.png', spineHex: 0x134e4a, live: true },
  { id: 'am-nhac-2',  title: 'Âm nhạc 4',    sub: 'KẾT NỐI TRI THỨC / NGHỆ THUẬT', meta: 'SẮP RA MẮT · SÁCH 3D', group: 'xa-hoi',   icon: '♪',       bg: '#45356e', fg: '#f8fafc', footBg: '#322552', footFg: '#e2e8f0', coverImg: 'assets/covers/am_nhac.jpg', live: false },
  { id: 'my-thuat-2', title: 'Mĩ thuật 4',   sub: 'KẾT NỐI TRI THỨC / NGHỆ THUẬT', meta: 'SẮP RA MẮT · SÁCH 3D', group: 'xa-hoi',   icon: '🎨',      bg: '#eae6db', fg: '#2b593f', footBg: '#2f6848', footFg: '#f0fdf4', coverImg: 'assets/covers/my_thuat.jpg', live: false },
  { id: 'toan-5',     title: 'Toán 5',       sub: 'KẾT NỐI TRI THỨC / BẮT BUỘC',   meta: 'SẮP RA MẮT · SÁCH 3D', group: 'bat-buoc', icon: 'π',       bg: '#6b281c', fg: '#fef3c7', footBg: '#d9b589', footFg: '#3f1810', coverImg: 'assets/covers/toan.jpg', live: false },
  { id: 'cong-nghe-5',title: 'Công nghệ 5',  sub: 'KẾT NỐI TRI THỨC / TỰ NHIÊN',   meta: 'SẮP RA MẮT · SÁCH 3D', group: 'tu-nhien', icon: '⚙',       bg: '#326b87', fg: '#f8fafc', footBg: '#244e63', footFg: '#e0f2fe', coverImg: 'assets/covers/cong_nghe.jpg', live: false }
];

const BOOK_LESSONS = {
  'tin-hoc-3': LESSONS_TIN3,
  'tin-hoc-4': LESSONS_TIN4,
  'tin-hoc-5': LESSONS_TIN5
};

const BOOK_PREVIEWS = {
  'tin-hoc-3': `
    <p style="margin:0 0 10px;">Sách <strong>Tin học 3 · Kết nối tri thức</strong> đã mở khóa bản 3D tương tác trực tiếp trên bàn học:</p>
    <ul style="padding-left:18px; margin:0; color:#20242c;">
      <li><strong>Mục lục 3D:</strong> 2 bệ mô hình thu nhỏ trực quan</li>
      <li><strong>Bài 1:</strong> Thông tin &amp; Quyết định (Ngã tư &amp; Đèn giao thông 3D + Giọng đọc MP3)</li>
      <li><strong>Bài 7:</strong> Luyện gõ bàn phím 10 ngón 3D (Bấm trực tiếp hoặc gõ phím thật!)</li>
    </ul>`,
  'tin-hoc-4': `
    <p style="margin:0 0 10px;">Sách <strong>Tin học 4 · Kết nối tri thức</strong> đầy đủ WebGL + CSS3D:</p>
    <ul style="padding-left:18px; margin:0; color:#20242c;">
      <li><strong>Bài 1 &amp; 2:</strong> Phần cứng &amp; Phần mềm (PC 3D &amp; Máy ảnh 3D)</li>
      <li><strong>Bài 8 &amp; 9:</strong> Định dạng &amp; Rạp Hiệu ứng chuyển trang 3D</li>
      <li><strong>Bài 14:</strong> Phòng lập trình Scratch 3.0 (Kéo-thả khối, Cảm biến, Biến số &amp; Game Bắt Sao!)</li>
    </ul>`,
  'tin-hoc-5': `
    <p style="margin:0 0 10px;">Sách <strong>Tin học 5 · Kết nối tri thức</strong> đã mở khóa bản 3D tương tác trực tiếp:</p>
    <ul style="padding-left:18px; margin:0; color:#20242c;">
      <li><strong>Mục lục 3D:</strong> 2 bệ mô hình Rô-bốt &amp; Địa cầu Internet</li>
      <li><strong>Bài 1:</strong> Em có thể làm gì với máy tính? (Rô-bốt vượt mê cung 3D + Giọng đọc MP3)</li>
      <li><strong>Bài 8:</strong> Tìm kiếm thông tin &amp; Địa cầu Internet 3D phóng gói tin vệ tinh!</li>
    </ul>`,
  'toan-4': `
    <p style="margin:0 0 10px;">Cuốn <strong>Toán 4 · Kết nối tri thức (Sắp ra mắt 3D)</strong> dự kiến mang tới các mô hình trực quan:</p>
    <ul style="padding-left:18px; margin:0; color:#20242c;">
      <li><strong>Hình học không gian:</strong> Xoay góc nhọn, góc tù, hình bình hành &amp; hình thoi 3D</li>
      <li><strong>Phân số trực quan:</strong> Cắt bánh pizza &amp; thanh phân số tương tác ngay trên trang sách</li>
      <li><strong>Đo lường 3D:</strong> Thước đo góc ảo &amp; cân đĩa thăng bằng vật lý</li>
    </ul>`,
  'toan-5': `
    <p style="margin:0 0 10px;">Cuốn <strong>Toán 5 · Kết nối tri thức (Sắp ra mắt 3D)</strong> dự kiến tích hợp:</p>
    <ul style="padding-left:18px; margin:0; color:#20242c;">
      <li><strong>Hình hộp chữ nhật &amp; Hình lập phương:</strong> Trải phẳng mặt cắt &amp; tính thể tích 3D</li>
      <li><strong>Hình trụ &amp; Hình tròn:</strong> Mô phỏng lăn chu vi và diện tích trực quan</li>
      <li><strong>Chuyển động đều:</strong> Đường đua mô phỏng vận tốc – quãng đường – thời gian</li>
    </ul>`,
  'tieng-viet': `
    <p style="margin:0 0 10px;">Cuốn <strong>Tiếng Việt · Kết nối tri thức (Sắp ra mắt 3D)</strong> dự kiến mang tới:</p>
    <ul style="padding-left:18px; margin:0; color:#20242c;">
      <li><strong>Sân khấu kể chuyện 3D:</strong> Nhân vật minh họa chuyển động theo giọng đọc truyền cảm</li>
      <li><strong>Luyện từ &amp; câu:</strong> Ghép thẻ câu tương tác &amp; trò chơi giải ô chữ</li>
      <li><strong>Tập làm văn:</strong> Bản đồ tư duy gợi ý ý tưởng sinh động</li>
    </ul>`,
  'scratch': `
    <p style="margin:0 0 10px;">Cuốn <strong>Tự học Scratch 3.0 (Sắp ra mắt 3D)</strong> dự kiến gồm 12 dự án game &amp; hoạt hình:</p>
    <ul style="padding-left:18px; margin:0; color:#20242c;">
      <li><strong>Dự án Game:</strong> Mèo bắt sao, Đua xe vượt chướng ngại vật, Bắn bóng toán học</li>
      <li><strong>Cảm biến &amp; Biến số:</strong> Thực hành trực tiếp ngay trong Phòng Scratch 3.0</li>
      <li><strong>Gợi ý:</strong> Em đã có thể trải nghiệm trước Phòng Scratch 3.0 trong sách <strong>Tin học 4</strong>!</li>
    </ul>`,
  'cong-nghe': `
    <p style="margin:0 0 10px;">Cuốn <strong>Công nghệ 4 (Sắp ra mắt 3D)</strong> dự kiến có mô hình lắp ghép kỹ thuật:</p>
    <ul style="padding-left:18px; margin:0; color:#20242c;">
      <li><strong>Lắp ghép mô hình 3D:</strong> Chế tạo chong chóng, cầu vượt &amp; robot giấy</li>
      <li><strong>Trồng hoa &amp; cây cảnh:</strong> Mô phỏng quy trình ươm hạt và chăm sóc cây xanh</li>
    </ul>`,
  'cong-nghe-5': `
    <p style="margin:0 0 10px;">Cuốn <strong>Công nghệ 5 (Sắp ra mắt 3D)</strong> dự kiến tích hợp:</p>
    <ul style="padding-left:18px; margin:0; color:#20242c;">
      <li><strong>Mạch điện &amp; Năng lượng mặt trời:</strong> Lắp mô hình đèn pin &amp; xe điện mặt trời 3D</li>
      <li><strong>Thiết kế sản phẩm:</strong> Phác thảo mô hình ngôi nhà thông minh</li>
    </ul>`,
  'tnxh': `
    <p style="margin:0 0 10px;">Cuốn <strong>Tự nhiên &amp; Xã hội (Sắp ra mắt 3D)</strong> dự kiến khám phá:</p>
    <ul style="padding-left:18px; margin:0; color:#20242c;">
      <li><strong>Hệ Mặt Trời 3D:</strong> Quay quanh Mặt Trời, ngày đêm và các mùa</li>
      <li><strong>Thế giới thực vật &amp; động vật:</strong> Quan sát bộ phận cây và vòng đời sinh vật</li>
    </ul>`,
  'am-nhac': `
    <p style="margin:0 0 10px;">Cuốn <strong>Âm nhạc (Sắp ra mắt 3D)</strong> dự kiến tích hợp nhạc cụ 3D:</p>
    <ul style="padding-left:18px; margin:0; color:#20242c;">
      <li><strong>Đàn Piano &amp; Thanh phách 3D:</strong> Chạm phím gõ nhịp theo giai điệu SGK</li>
      <li><strong>Khuông nhạc tương tác:</strong> Nhận diện cao độ và trường độ trực quan</li>
    </ul>`,
  'am-nhac-2': `
    <p style="margin:0 0 10px;">Cuốn <strong>Âm nhạc 4 (Sắp ra mắt 3D)</strong> dự kiến có sáo Recorder 3D, kèn phím ảo &amp; trò chơi đọc nốt nhạc theo nhịp.</p>`,
  'my-thuat': `
    <p style="margin:0 0 10px;">Cuốn <strong>Mĩ thuật (Sắp ra mắt 3D)</strong> dự kiến có xưởng pha màu 3D, nặn đất sét khối lập thể &amp; phòng trưng bày tranh của em.</p>`,
  'my-thuat-2': `
    <p style="margin:0 0 10px;">Cuốn <strong>Mĩ thuật 4 (Sắp ra mắt 3D)</strong> dự kiến có tạo hình khối 3D, vẽ phối cảnh thiên nhiên và bảo tàng số tương tác.</p>`,
  'hdtn': `
    <p style="margin:0 0 10px;">Cuốn <strong>Hoạt động Trải nghiệm (Sắp ra mắt 3D)</strong> dự kiến có bản đồ kỹ năng sống, tình huống giao tiếp 3D và sổ tay rèn luyện mỗi ngày.</p>`,
  'gdtc': `
    <p style="margin:0 0 10px;">Cuốn <strong>Giáo dục Thể chất (Sắp ra mắt 3D)</strong> dự kiến có nhân vật 3D hướng dẫn bài thể dục nhịp điệu, khởi động và luật bóng đá tiểu học.</p>`
};

const GROUP_LABELS = {
  all: 'Tất cả 16 đầu sách',
  tin: 'Tin học',
  'bat-buoc': 'Môn Bắt buộc',
  'tu-nhien': 'Tự nhiên & Công nghệ',
  'xa-hoi': 'Xã hội & Nghệ thuật'
};

let activeIndex = BOOKS.findIndex(b => b.id === 'tin-hoc-4');
let activeBookId = 'tin-hoc-4';
let activeFilterGroup = 'tin';
let isGridView = false;
let modalBookId = 'tin-hoc-4';
let isLaunching = false;
let stage = null;
let currentPage = 0;

const LESSON_INDEX = buildLessonIndex(BOOKS, BOOK_LESSONS);
const studyStreak = syncStudyStreak(window.localStorage);

const woodenLedge = document.getElementById('wooden-ledge');
const shelfGridWrap = document.getElementById('shelf-grid-wrap');
const shelfGrid = document.getElementById('shelf-grid');
const shelfGridHeading = document.getElementById('shelf-grid-heading');
const shelfGridCount = document.getElementById('shelf-grid-count');
const shelfBottom = document.getElementById('shelf-bottom');
const btnViewShelf = document.getElementById('btn-view-shelf');
const btnViewGrid = document.getElementById('btn-view-grid');
const homeTocPopover = document.getElementById('home-toc-popover');
const homeTocTitle = document.getElementById('home-toc-title');
const homeTocList = document.getElementById('home-toc-list');
const btnQuickToc = document.getElementById('btn-quick-toc');
const btnQuickResume = document.getElementById('btn-quick-resume');
const shelfSoonActions = document.getElementById('shelf-soon-actions');
const btnSoonPreview = document.getElementById('btn-soon-preview');
const btnSoonVote = document.getElementById('btn-soon-vote');
const btnModalVote = document.getElementById('btn-modal-vote');
const btnEnterDesk = document.getElementById('btn-enter-desk');
const searchInput = document.getElementById('shelf-search');
const btnClearSearch = document.getElementById('btn-clear-search');
const searchResultsEl = document.getElementById('shelf-search-results');

function getActiveLessons() {
  return BOOK_LESSONS[activeBookId] || LESSONS_TIN4;
}
function getActiveBookMeta() {
  return BOOKS.find(b => b.id === activeBookId) || BOOKS.find(b => b.id === 'tin-hoc-4');
}

function readShelfCssMetrics() {
  const cs = getComputedStyle(shelfView);
  const parsePx = (name, fallback) => {
    const v = parseFloat(cs.getPropertyValue(name));
    return Number.isFinite(v) && v > 0 ? v : fallback;
  };
  return {
    spineWidth: parsePx('--spine-w', 58),
    activeWidth: parsePx('--active-w', 254),
    gap: parsePx('--track-gap', 5),
    activeMargin: parsePx('--active-margin', 24),
    padLeft: parsePx('--track-pad', 40)
  };
}

function updateVoteButtonEl(btnEl, bookId) {
  if (!btnEl || !bookId) return;
  const userVotes = loadUserVotedBookIds(window.localStorage);
  const { voted, count } = getBookVoteStatus(bookId, userVotes);
  btnEl.classList.toggle('voted', voted);
  btnEl.setAttribute('aria-pressed', voted ? 'true' : 'false');
  btnEl.textContent = voted
    ? `❤️ Đã bình chọn (${count})`
    : `🤍 Bình chọn ra mắt trước (${count})`;
}

function handleToggleBookVote(bookId) {
  if (!bookId) return;
  sound.playClick();
  const res = toggleBookVote(window.localStorage, bookId);
  const book = BOOKS.find(b => b.id === bookId);
  const cur = BOOKS[activeIndex];
  if (cur && cur.id === bookId) updateVoteButtonEl(btnSoonVote, bookId);
  if (modalBookId === bookId) updateVoteButtonEl(btnModalVote, bookId);
  if (isGridView) renderGrid();
  if (book) {
    showToast(
      res.voted
        ? `❤️ Cảm ơn em đã bình chọn cho "${book.title}"! (${res.count} lượt bình chọn)`
        : `Đã bỏ bình chọn cho "${book.title}" (${res.count} lượt).`
    );
  }
}

function refreshHomeProfileUI() {
  const stars = rewardsStore.getStars();
  const maxStars = getMaxStars();
  const rank = getRankCertificate(stars);
  const nextGift = getNextRewardHint(stars, DESK_REWARDS);

  const starsEl = document.getElementById('home-profile-stars');
  const streakEl = document.getElementById('home-profile-streak');
  const rankEl = document.getElementById('home-profile-rank');
  const profileBtn = document.getElementById('btn-home-profile');

  const RANK_LABELS = {
    1: 'Tân binh Tin học 3D',
    2: 'Hiệp sĩ Công nghệ 3D',
    3: 'Kỹ sư Nhí Tài năng',
    4: 'Siêu sao SuperBook 3D'
  };

  if (starsEl) starsEl.textContent = `⭐ ${stars}/${maxStars}`;
  if (streakEl) streakEl.textContent = `🔥 ${studyStreak.count} ngày`;
  if (rankEl) rankEl.textContent = RANK_LABELS[rank.tier] || rank.title;
  if (profileBtn) {
    profileBtn.title = nextGift
      ? `Thành tích: ${stars}/${maxStars} ⭐ · Còn ${nextGift.starsRequired - stars} ⭐ mở khóa ${nextGift.icon} ${nextGift.name}!`
      : `Xuất sắc! Em đã mở khóa trọn bộ quà bàn học 3D (${stars}/${maxStars} ⭐)!`;
  }

  // Update per-book spine progress bars on live books
  const completed = rewardsStore.state.completedQuests || [];
  shelfTrack.querySelectorAll('.shelf-book[data-book-id]').forEach((el) => {
    const bid = el.dataset.bookId;
    const prog = computeBookProgress(bid, QUESTS, completed);
    if (prog.total <= 0) return;
    const fill = el.querySelector('.spine-progress-fill');
    const sub = el.querySelector('.spine-foot-sub');
    if (fill) fill.style.width = `${prog.pct}%`;
    if (sub) sub.textContent = prog.done > 0 ? `${prog.done}/${prog.total} ⭐` : '3D · MỞ';
  });

  if (isGridView) renderGrid();
}

function refreshHomeResumeBtn() {
  if (!btnQuickResume) return;
  const last = loadLastRead(window.localStorage, BOOKS);
  if (!last) {
    btnQuickResume.classList.add('hidden');
    return;
  }
  const label = last.lessonTitle
    ? `▶ Học tiếp: ${last.bookTitle} · ${last.lessonTitle}`
    : `▶ Học tiếp: ${last.bookTitle}`;
  btnQuickResume.textContent = label;
  btnQuickResume.title = label;
  btnQuickResume.classList.remove('hidden');
}

function closeHomeToc() {
  if (homeTocPopover) homeTocPopover.classList.add('hidden');
  if (btnQuickToc) btnQuickToc.setAttribute('aria-expanded', 'false');
}

function openHomeTocForActiveBook() {
  const cur = BOOKS[activeIndex];
  if (!cur || !cur.live || !homeTocPopover || !homeTocList) return;
  const lessons = BOOK_LESSONS[cur.id] || [];
  if (homeTocTitle) homeTocTitle.textContent = `${cur.title} · ${lessons.length - 1} bài học 3D`;
  const completed = new Set(rewardsStore.state.completedQuests || []);

  homeTocList.innerHTML = '';
  lessons.forEach((lesson, idx) => {
    const qMatch = QUESTS.find((q) => q.bookId === cur.id && q.pageIdx === idx);
    const doneStar = qMatch && completed.has(qMatch.id);
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'home-toc-item';
    item.innerHTML = `
      <div>
        <div class="home-toc-item-title">${doneStar ? '⭐ ' : ''}${lesson.shortTitle} · ${lesson.fullTitle}</div>
        <div class="home-toc-item-sub">${idx === 0 ? 'Bệ mô hình 3D tổng quan của cuốn sách' : (lesson.statusBody || 'Mở trực tiếp bài học 3D tương tác')}</div>
      </div>
      <span class="home-toc-item-go">${idx === 0 ? 'Mục lục →' : 'Vào bài →'}</span>
    `;
    item.addEventListener('click', () => {
      closeHomeToc();
      launchBook3D({ bookId: cur.id, pageIdx: idx, autoPop3D: idx > 0 });
    });
    homeTocList.appendChild(item);
  });

  homeTocPopover.classList.remove('hidden');
  if (btnQuickToc) btnQuickToc.setAttribute('aria-expanded', 'true');
}

// Build all bookshelf DOM nodes ONCE so CSS transitions glide smoothly without DOM rebuilds!
function initShelf() {
  shelfTrack.innerHTML = '';
  const completed = rewardsStore.state.completedQuests || [];
  BOOKS.forEach((b, idx) => {
    const el = document.createElement('div');
    el.className = 'shelf-book';
    el.dataset.index = idx;
    el.dataset.bookId = b.id;
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${b.title} (${b.live ? 'Đang mở 3D' : 'Sắp ra mắt'})`);

    const prog = b.live ? computeBookProgress(b.id, QUESTS, completed) : { done: 0, total: 0, pct: 0 };
    const progressBarHtml = b.live
      ? `<div class="spine-progress-track" title="Tiến độ sao: ${prog.done}/${prog.total} ⭐"><div class="spine-progress-fill" style="width:${prog.pct}%;"></div></div>`
      : '';

    el.innerHTML = `
      <div class="book-spine" style="background:${b.bg}; color:${b.fg};">
        <div style="display:flex; flex-direction:column; align-items:center;">
          ${b.live ? '<span class="spine-live-dot" title="Đang mở 3D"></span>' : ''}
          <div class="spine-icon">${b.icon}</div>
        </div>
        <div class="spine-title">${b.title}</div>
        ${progressBarHtml}
        <div class="spine-foot" style="background:${b.footBg}; color:${b.footFg};">
          Super<br/>Book
          <span class="spine-foot-sub">${b.live ? (prog.done > 0 ? `${prog.done}/${prog.total} ⭐` : '3D · MỞ') : 'SẮP RA'}</span>
        </div>
      </div>
      <div class="cover-face">
        <div class="cover-img-wrap">
          <img src="${b.coverImg}" alt="${b.title}" loading="eager" />
          <div class="cover-foil-glare" aria-hidden="true"></div>
        </div>
        <div class="cover-badge-3d">3D</div>
        <div class="cover-open-circle ${b.live ? '' : 'cover-soon-circle'}">
          ${b.live ? 'MỞ<br/>SÁCH' : 'XEM<br/>TRƯỚC'}
        </div>
      </div>
    `;

    // 3D Parallax Mouse Tilt + Laminated Foil Shimmer on the active book cover!
    const coverFace = el.querySelector('.cover-face');
    const foilEl = el.querySelector('.cover-foil-glare');
    el.addEventListener('pointermove', (e) => {
      if (!el.classList.contains('active')) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (py - 0.5) * -14;
      const ry = (px - 0.5) * 16;
      coverFace.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
      if (foilEl) {
        foilEl.style.setProperty('--mx', `${Math.round(px * 100)}%`);
        foilEl.style.setProperty('--my', `${Math.round(py * 100)}%`);
      }
    });
    el.addEventListener('pointerleave', () => {
      coverFace.style.transform = '';
    });

    const activateOrOpen = () => {
      if (shelfDragged) return;
      if (idx !== activeIndex) {
        sound.playClick();
        activeIndex = idx;
        renderShelf();
      } else {
        openBookInfo(b);
      }
    };
    el.addEventListener('click', activateOrOpen);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateOrOpen();
      }
    });

    shelfTrack.appendChild(el);
  });
}

function renderShelf() {
  if (shelfTrack.children.length === 0) initShelf();

  closeHomeToc();

  Array.from(shelfTrack.children).forEach((el, idx) => {
    el.classList.toggle('active', idx === activeIndex);
  });

  // Update bottom caption & quick-action buttons
  const cur = BOOKS[activeIndex];
  captionTitle.textContent = cur.title;
  captionSub.textContent = cur.sub;
  captionMeta.textContent = cur.meta;
  const livePill = document.getElementById('caption-live-pill');
  const quickActs = document.getElementById('shelf-quick-actions');
  if (livePill) livePill.style.display = cur.live ? 'inline-block' : 'none';
  if (quickActs) quickActs.style.display = cur.live ? 'flex' : 'none';
  const scratchQuickBtn = document.getElementById('btn-quick-scratch');
  if (scratchQuickBtn) scratchQuickBtn.classList.toggle('hidden', cur.id !== 'tin-hoc-4');
  if (shelfSoonActions) {
    shelfSoonActions.classList.toggle('hidden', !!cur.live);
    if (!cur.live) updateVoteButtonEl(btnSoonVote, cur.id);
  }

  // Sync floating 3D book hologram with the centered book
  if (home3D && home3D.setActiveBook) {
    home3D.setActiveBook(cur.id);
  }

  // Compute exact final center analytically using current responsive CSS variables
  const wrapW = shelfTrackWrap.clientWidth || window.innerWidth;
  const metrics = readShelfCssMetrics();
  const shift = computeShelfTransform({
    activeIndex,
    wrapWidth: wrapW,
    ...metrics
  });
  shelfTrack.style.transform = `translate3d(${shift}px, 0, 0)`;
  applyShelfFilterDim();
}

function renderGrid() {
  if (!shelfGrid) return;
  const list = filterBooks(BOOKS, activeFilterGroup);
  const completed = rewardsStore.state.completedQuests || [];
  const userVotes = loadUserVotedBookIds(window.localStorage);

  if (shelfGridHeading) {
    shelfGridHeading.textContent = `Thư viện sách · ${GROUP_LABELS[activeFilterGroup] || 'Tất cả'}`;
  }
  if (shelfGridCount) {
    const liveCount = list.filter((b) => b.live).length;
    shelfGridCount.textContent = `${list.length} đầu sách · ${liveCount} đang mở 3D`;
  }

  shelfGrid.innerHTML = '';
  list.forEach((b) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `grid-book-card ${b.live ? 'live' : 'soon'}`;

    let footerHtml = '';
    if (b.live) {
      const prog = computeBookProgress(b.id, QUESTS, completed);
      footerHtml = `
        <div class="grid-book-progress">
          <div class="grid-book-progress-row">
            <span>Tiến độ 3D</span>
            <span>${prog.done}/${prog.total} ⭐</span>
          </div>
          <div class="grid-book-progress-bar">
            <div class="grid-book-progress-fill" style="width:${prog.pct}%;"></div>
          </div>
        </div>
      `;
    } else {
      const vote = getBookVoteStatus(b.id, userVotes);
      footerHtml = `<div class="grid-book-votes">${vote.voted ? '❤️' : '🤍'} ${vote.count} bình chọn</div>`;
    }

    card.innerHTML = `
      <div class="grid-book-cover">
        <img src="${b.coverImg}" alt="${b.title}" loading="lazy" />
        <span class="grid-book-badge ${b.live ? '' : 'soon'}">${b.live ? '3D · MỞ' : 'SẮP RA'}</span>
      </div>
      <div class="grid-book-title">${b.title}</div>
      <div class="grid-book-meta">${b.meta}</div>
      ${footerHtml}
    `;

    card.addEventListener('click', () => {
      const fullIdx = BOOKS.findIndex((x) => x.id === b.id);
      if (fullIdx >= 0) activeIndex = fullIdx;
      openBookInfo(b);
    });
    shelfGrid.appendChild(card);
  });
}

function setLibraryViewMode(gridMode) {
  isGridView = !!gridMode;
  closeHomeToc();
  if (btnViewShelf) btnViewShelf.classList.toggle('active', !isGridView);
  if (btnViewGrid) btnViewGrid.classList.toggle('active', isGridView);
  if (shelfTrackWrap) shelfTrackWrap.classList.toggle('hidden', isGridView);
  if (woodenLedge) woodenLedge.classList.toggle('hidden', isGridView);
  if (shelfBottom) shelfBottom.classList.toggle('hidden', isGridView);
  if (shelfGridWrap) shelfGridWrap.classList.toggle('hidden', !isGridView);
  if (home3D && home3D.setGridMode) home3D.setGridMode(isGridView);
  if (isGridView) renderGrid();
  else renderShelf();
}

if (btnViewShelf) {
  btnViewShelf.addEventListener('click', () => {
    sound.playClick();
    setLibraryViewMode(false);
  });
}
if (btnViewGrid) {
  btnViewGrid.addEventListener('click', () => {
    sound.playClick();
    setLibraryViewMode(true);
  });
}

// Smooth mouse/touch drag-to-swipe on the bookshelf
let dragStartX = 0, shelfDragged = false, pointerDownOnShelf = false;
shelfTrackWrap.addEventListener('pointerdown', (e) => {
  pointerDownOnShelf = true;
  shelfDragged = false;
  dragStartX = e.clientX;
});
window.addEventListener('pointermove', (e) => {
  if (!pointerDownOnShelf) return;
  if (Math.abs(e.clientX - dragStartX) > 28) {
    shelfDragged = true;
    const dir = e.clientX < dragStartX ? 1 : -1;
    dragStartX = e.clientX;
    stepShelf(dir);
  }
});
window.addEventListener('pointerup', () => {
  pointerDownOnShelf = false;
  setTimeout(() => { shelfDragged = false; }, 60);
});

function openBookInfo(book) {
  sound.playClick();
  modalBookId = book.id;
  const titleEl = document.getElementById('modal-book-title');
  const coverEl = document.getElementById('modal-book-cover');
  const bodyEl = document.getElementById('modal-book-body');

  if (coverEl) coverEl.src = book.coverImg || 'assets/pages/c4.png';
  if (bodyEl) {
    bodyEl.innerHTML = BOOK_PREVIEWS[book.id] || `<p style="margin:0;">Cuốn <strong>${book.title}</strong> đang được đội ngũ NHP SuperBook 3D xây dựng mô hình tương tác. Em hãy bấm bình chọn để ưu tiên ra mắt sớm nhé!</p>`;
  }

  if (book.live) {
    activeBookId = book.id;
    if (titleEl) titleEl.textContent = `${book.title} · Sách Sống Động 3D`;
    if (btnEnterDesk) btnEnterDesk.classList.remove('hidden');
    if (btnModalVote) btnModalVote.classList.add('hidden');
  } else {
    if (titleEl) titleEl.textContent = `${book.title} · Sắp ra mắt 3D`;
    if (btnEnterDesk) btnEnterDesk.classList.add('hidden');
    if (btnModalVote) {
      btnModalVote.classList.remove('hidden');
      updateVoteButtonEl(btnModalVote, book.id);
    }
  }
  bookInfoModal.classList.remove('hidden');
}

function stepShelf(delta) {
  const next = (activeIndex + delta + BOOKS.length) % BOOKS.length;
  sound.playClick();
  activeIndex = next;
  renderShelf();
}

document.getElementById('btn-shelf-prev').addEventListener('click', () => stepShelf(-1));
document.getElementById('btn-shelf-next').addEventListener('click', () => stepShelf(1));

// Filter pills highlight matching group & gently dim others (and filter Grid view)
function applyShelfFilterDim() {
  Array.from(shelfTrack.children).forEach((el, idx) => {
    const b = BOOKS[idx];
    const match = activeFilterGroup === 'all' || b.group === activeFilterGroup;
    el.classList.toggle('dimmed', !match && idx !== activeIndex);
  });
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilterGroup = btn.dataset.filter;
    sound.playClick();
    activeIndex = pickDefaultActiveIndex(BOOKS, activeFilterGroup);
    if (isGridView) renderGrid();
    else renderShelf();
  });
});

// Room Lighting Mode Switcher (Day / Sunset / Night)
document.querySelectorAll('.theme-dot-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.theme-dot-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    shelfView.classList.remove('theme-day', 'theme-sunset', 'theme-night');
    shelfView.classList.add(`theme-${btn.dataset.theme}`);
    home3D.setTheme(btn.dataset.theme);
    sound.playClick();
  });
});

// Smart Search with instant book & lesson dropdown (Vietnamese accent-insensitive)
function hideSearchResults() {
  if (searchResultsEl) searchResultsEl.classList.add('hidden');
}

function renderSearchResults(rawQuery) {
  if (!searchResultsEl) return;
  const trimmed = (rawQuery || '').trim();
  if (btnClearSearch) btnClearSearch.classList.toggle('hidden', !trimmed);
  if (!trimmed) {
    hideSearchResults();
    applyShelfFilterDim();
    return;
  }

  const res = searchCatalog(BOOKS, LESSON_INDEX, trimmed);
  searchResultsEl.innerHTML = '';

  if (res.books.length === 0 && res.lessons.length === 0) {
    const emptyEl = document.createElement('div');
    emptyEl.className = 'search-empty-msg';
    emptyEl.textContent = `Không tìm thấy sách hay bài học cho "${trimmed}". Thử gõ "Scratch", "Bài 9", "PC" hoặc "Toán"...`;
    searchResultsEl.appendChild(emptyEl);
    searchResultsEl.classList.remove('hidden');
    return;
  }

  if (res.lessons.length > 0) {
    const grp = document.createElement('div');
    grp.className = 'search-group-label';
    grp.textContent = 'Bài học 3D — Vào thẳng';
    searchResultsEl.appendChild(grp);

    res.lessons.forEach((l) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-result-item';
      btn.setAttribute('role', 'option');
      btn.innerHTML = `
        <div class="search-result-main">
          <div class="search-result-title">${l.shortTitle} · ${l.fullTitle}</div>
          <div class="search-result-sub">${l.bookTitle}</div>
        </div>
        <span class="search-result-tag lesson">Mở bài</span>
      `;
      btn.addEventListener('click', () => {
        hideSearchResults();
        launchBook3D({ bookId: l.bookId, pageIdx: l.pageIdx, autoPop3D: true });
      });
      searchResultsEl.appendChild(btn);
    });
  }

  if (res.books.length > 0) {
    const grp = document.createElement('div');
    grp.className = 'search-group-label';
    grp.textContent = 'Sách giáo khoa';
    searchResultsEl.appendChild(grp);

    res.books.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-result-item';
      btn.setAttribute('role', 'option');
      btn.innerHTML = `
        <div class="search-result-main">
          <div class="search-result-title">${b.title}</div>
          <div class="search-result-sub">${b.meta}</div>
        </div>
        <span class="search-result-tag ${b.live ? '' : 'soon'}">${b.live ? '3D · MỞ' : 'SẮP RA'}</span>
      `;
      btn.addEventListener('click', () => {
        hideSearchResults();
        const idx = BOOKS.findIndex((x) => x.id === b.id);
        if (idx >= 0) {
          activeIndex = idx;
          if (isGridView) setLibraryViewMode(false);
          else renderShelf();
        }
        openBookInfo(b);
      });
      searchResultsEl.appendChild(btn);
    });
  }

  // Also gently snap shelf to best book match if currently in 3D Shelf mode
  if (!isGridView && res.books.length > 0) {
    const idx = BOOKS.findIndex((x) => x.id === res.books[0].id);
    if (idx >= 0 && idx !== activeIndex) {
      activeIndex = idx;
      renderShelf();
    }
  }

  searchResultsEl.classList.remove('hidden');
}

if (searchInput) {
  searchInput.addEventListener('input', (e) => renderSearchResults(e.target.value));
  searchInput.addEventListener('focus', () => {
    if (searchInput.value.trim()) renderSearchResults(searchInput.value);
  });
}
if (btnClearSearch) {
  btnClearSearch.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    btnClearSearch.classList.add('hidden');
    hideSearchResults();
    if (searchInput) searchInput.focus();
  });
}

// Click outside closes Search dropdown and Quick TOC popover
document.addEventListener('click', (e) => {
  const sw = document.getElementById('shelf-search-wrap');
  if (sw && !sw.contains(e.target)) hideSearchResults();
  if (
    homeTocPopover &&
    !homeTocPopover.classList.contains('hidden') &&
    !homeTocPopover.contains(e.target) &&
    btnQuickToc &&
    !btnQuickToc.contains(e.target)
  ) {
    closeHomeToc();
  }
});

// Cinematic pull-out + camera zoom entry into 3D Desk (with optional direct lesson/Scratch/SGK jump!)
function launchBook3D(arg = false) {
  if (isLaunching) return;
  const opts = typeof arg === 'boolean'
    ? (arg ? { bookId: 'tin-hoc-4', pageIdx: 5, autoPop3D: true, openScratch: true } : {})
    : (arg || {});

  const chosen = BOOKS[activeIndex];
  if (opts.bookId) {
    activeBookId = opts.bookId;
    const matchIdx = BOOKS.findIndex((b) => b.id === opts.bookId);
    if (matchIdx >= 0 && matchIdx !== activeIndex) {
      activeIndex = matchIdx;
      if (!isGridView) renderShelf();
    }
  } else if (chosen && chosen.live) {
    activeBookId = chosen.id;
  }

  const bookMeta = getActiveBookMeta();
  const tocTitleEl = document.getElementById('toc-drawer-title');
  if (tocTitleEl) tocTitleEl.textContent = `Mục lục · ${bookMeta.title}`;

  isLaunching = true;
  closeHomeToc();
  hideSearchResults();
  bookInfoModal.classList.add('hidden');

  // Cinematic book pull-out lift + 3D room camera glide + page-pull sound
  sound.playFlip();
  const activeBookEl = shelfTrack.querySelector('.shelf-book.active');
  if (activeBookEl && !isGridView) activeBookEl.classList.add('pulling-out');
  if (home3D && home3D.triggerLaunchZoom) home3D.triggerLaunchZoom();

  setTimeout(() => {
    shelfView.classList.add('leaving-cinematic');
  }, 140);

  setTimeout(() => {
    isLaunching = false;
    if (activeBookEl) activeBookEl.classList.remove('pulling-out');
    shelfView.classList.add('hidden');
    shelfView.classList.remove('leaving', 'leaving-cinematic');
    home3D.setPaused(true);
    readerView.classList.remove('hidden');
    if (!isRainyWeather && currentTimeOfDay !== 'night') sound.setBirdsEnabled(true, true);

    if (!stage) {
      stage = new BookStage(document.getElementById('stage'), document.getElementById('css-layer'));
      stage.onCoverClick = openBookFromCover;
      stage.onWalkZoneChange = (zone) => syncWalkZoneUI(zone);
      stage.onWalkStart = () => enterWalkModeUI();
      stage.openStreetFoodModal = (prefId) => openStreetFoodModal(prefId);
    }
    if (stage.setBookCover) {
      stage.setBookCover(bookMeta.coverImg || 'assets/pages/c4.png', bookMeta.spineHex || 0x16324f);
    }
    if (stage.syncUnlockedDeskProps) {
      stage.syncUnlockedDeskProps(rewardsStore.getActiveProps());
    }
    if (stage.setTimeOfDay) stage.setTimeOfDay(currentTimeOfDay);
    if (stage.setWeather) stage.setWeather(isRainyWeather ? 'rain' : 'sun');
    refreshRewardsUI();

    const targetPage = Number.isInteger(opts.pageIdx) ? opts.pageIdx : null;
    if (targetPage !== null) {
      const enterTargetPage = () => {
        coverPrompt.classList.add('hidden');
        hudTopLeft.classList.remove('hidden');
        hudTopRight.classList.remove('hidden');
        hudBottom.classList.remove('hidden');
        goToPage(targetPage);
        if (opts.autoPop3D) {
          const btnPop = modelControls.querySelector('.action-pill');
          if (btnPop) btnPop.click();
        }
        if (opts.openScratch) {
          setTimeout(() => {
            const m = document.getElementById('scratch-studio-modal');
            if (m) m.classList.remove('hidden');
          }, 420);
        }
      };
      if (stage.isBookOpen) {
        stage.setCameraPreset('book', 400);
        enterTargetPage();
      } else {
        stage.openBook(enterTargetPage);
      }
    } else {
      stage.closeBook();
      coverPrompt.classList.remove('hidden');
      hudTopLeft.classList.add('hidden');
      hudTopRight.classList.add('hidden');
      hudBottom.classList.add('hidden');
    }
  }, 460);
}

// Wire Quick Actions, Portals, TOC Popover, Resume, Profile & Coming-Soon Voting
const btnQuickOpen = document.getElementById('btn-quick-open');
if (btnQuickOpen) btnQuickOpen.addEventListener('click', () => launchBook3D());
const btnQuickScratch = document.getElementById('btn-quick-scratch');
if (btnQuickScratch) btnQuickScratch.addEventListener('click', () => launchBook3D({ bookId: 'tin-hoc-4', pageIdx: 5, autoPop3D: true, openScratch: true }));

if (btnQuickToc) {
  btnQuickToc.addEventListener('click', () => {
    sound.playClick();
    if (homeTocPopover && !homeTocPopover.classList.contains('hidden')) closeHomeToc();
    else openHomeTocForActiveBook();
  });
}
const btnCloseHomeToc = document.getElementById('btn-close-home-toc');
if (btnCloseHomeToc) btnCloseHomeToc.addEventListener('click', () => { sound.playClick(); closeHomeToc(); });

if (btnQuickResume) {
  btnQuickResume.addEventListener('click', () => {
    const last = loadLastRead(window.localStorage, BOOKS);
    if (!last) return;
    launchBook3D({ bookId: last.bookId, pageIdx: last.pageIdx, autoPop3D: last.pageIdx > 0 });
  });
}

if (btnSoonPreview) {
  btnSoonPreview.addEventListener('click', () => {
    const cur = BOOKS[activeIndex];
    if (cur) openBookInfo(cur);
  });
}
if (btnSoonVote) {
  btnSoonVote.addEventListener('click', () => {
    const cur = BOOKS[activeIndex];
    if (cur && !cur.live) handleToggleBookVote(cur.id);
  });
}
if (btnModalVote) {
  btnModalVote.addEventListener('click', () => {
    handleToggleBookVote(modalBookId);
  });
}

// 4 Quick-Launch Portal buttons above the bookshelf
const PORTAL_ROUTES = {
  'tin4-pc':      { bookId: 'tin-hoc-4', pageIdx: 1, autoPop3D: true },
  'tin4-effects': { bookId: 'tin-hoc-4', pageIdx: 4, autoPop3D: true },
  'tin4-scratch': { bookId: 'tin-hoc-4', pageIdx: 5, autoPop3D: true, openScratch: true },
  'tin4-sgk':     { bookId: 'tin-hoc-4', pageIdx: 1, stayOnSgk: true }
};
document.querySelectorAll('.home-portal-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const route = PORTAL_ROUTES[btn.dataset.portal];
    if (route) launchBook3D(route);
  });
});

// Student Mini Profile Pill opens Rewards & Desk Gifts modal directly from Home
const btnHomeProfile = document.getElementById('btn-home-profile');
if (btnHomeProfile) {
  btnHomeProfile.addEventListener('click', () => {
    sound.playClick();
    refreshRewardsUI();
    const rm = document.getElementById('rewards-modal');
    if (rm) rm.classList.remove('hidden');
  });
}

// Wheel & Keyboard arrows on bookshelf
let wheelLock = 0;
shelfTrackWrap.addEventListener('wheel', (e) => {
  if (shelfView.classList.contains('hidden') || isGridView) return;
  const now = performance.now();
  if (now - wheelLock < 220) return;
  wheelLock = now;
  stepShelf((e.deltaY || e.deltaX) > 0 ? 1 : -1);
}, { passive: true });

const WALK_KEY_MAP = {
  ArrowUp: 'forward',
  ArrowDown: 'backward',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'forward',
  KeyS: 'backward',
  KeyA: 'left',
  KeyD: 'right',
  KeyE: 'up',
  KeyQ: 'down',
};

function isAnyModalOpen() {
  return Boolean(document.querySelector('.modal-backdrop:not(.hidden)'));
}

window.addEventListener('keydown', (e) => {
  const activeTag = document.activeElement ? document.activeElement.tagName : '';
  const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA';

  if (e.key === 'Escape') {
    closeHomeToc();
    hideSearchResults();
    if (!bookInfoModal.classList.contains('hidden')) bookInfoModal.classList.add('hidden');
    return;
  }

  if (!shelfView.classList.contains('hidden') && bookInfoModal.classList.contains('hidden') && !isTyping && !isGridView) {
    if (e.key === 'ArrowLeft') stepShelf(-1);
    if (e.key === 'ArrowRight') stepShelf(1);
    if (e.key === 'Enter') openBookInfo(BOOKS[activeIndex]);
    return;
  }

  if (!readerView.classList.contains('hidden') && stage && !isTyping && !isAnyModalOpen()) {
    const walkDir = WALK_KEY_MAP[e.code];
    if (walkDir) {
      e.preventDefault();
      stage.setWalkInput(walkDir, true);
      const padKey = document.querySelector(`.walk-key[data-walk="${walkDir}"]`);
      if (padKey) padKey.classList.add('pressed');
      return;
    }
    if (stage.isBookOpen) {
      if (e.key === '[') goToPage(currentPage - 1);
      if (e.key === ']') goToPage(currentPage + 1);
    }
    if (e.code === 'KeyR' && (stage.isFreeRoam || stage.currentPreset === 'window')) {
      setCamBtn('btn-cam-book', 'book');
    }
  }
});

window.addEventListener('keyup', (e) => {
  const walkDir = WALK_KEY_MAP[e.code];
  if (walkDir && stage && stage.setWalkInput) {
    stage.setWalkInput(walkDir, false);
    const padKey = document.querySelector(`.walk-key[data-walk="${walkDir}"]`);
    if (padKey) padKey.classList.remove('pressed');
  }
});

window.addEventListener('blur', () => {
  if (stage && stage.clearWalkInput) stage.clearWalkInput();
  document.querySelectorAll('.walk-key.pressed').forEach(el => el.classList.remove('pressed'));
});

window.addEventListener('resize', () => {
  if (!shelfView.classList.contains('hidden') && !isGridView) renderShelf();
});

renderShelf();
refreshHomeProfileUI();
refreshHomeResumeBtn();

// ================= READER TRANSITION =================
document.getElementById('btn-close-info').addEventListener('click', () => {
  bookInfoModal.classList.add('hidden');
});

if (btnEnterDesk) btnEnterDesk.addEventListener('click', () => launchBook3D({ bookId: modalBookId }));

function openBookFromCover() {
  sound.playFlip();
  coverPrompt.classList.add('hidden');
  stage.openBook(() => {
    hudTopLeft.classList.remove('hidden');
    hudTopRight.classList.remove('hidden');
    hudBottom.classList.remove('hidden');
    goToPage(0);
  });
}

document.getElementById('btn-open-cover').addEventListener('click', openBookFromCover);

let lessonAudio = null;
function stopLessonAudio() {
  if (lessonAudio) {
    lessonAudio.pause();
    lessonAudio.currentTime = 0;
    lessonAudio = null;
  }
}

function playCharVoice(file) {
  if (!sound.sfxEnabled) return;
  try {
    const a = new Audio(`assets/audio/chars/${file}`);
    a.volume = 0.85;
    a.play().catch(() => {});
  } catch (_) {}
}

function updateTutorBar() {
  const hint = getTutorHintForContext(activeBookId, currentPage, rewardsStore.state);
  const spEl = document.getElementById('tutor-speaker');
  const txEl = document.getElementById('tutor-text');
  if (spEl) {
    spEl.textContent = hint.char === 'doraemon' ? '🔔 Trợ giảng Doraemon' : '🎒 Trợ giảng Bé Hoàng';
    spEl.style.background = hint.done ? '#dcfce7' : '#ccfbf1';
    spEl.style.color = hint.done ? '#15803d' : '#0f766e';
  }
  if (txEl) txEl.textContent = hint.text;
}

const appCtx = {
  sound,
  goToPage,
  playAudio(src, btnEl) {
    if (lessonAudio && !lessonAudio.paused && lessonAudio.datasetSrc === src) {
      stopLessonAudio();
      if (btnEl) btnEl.textContent = '🔊 Nghe giảng';
      return;
    }
    stopLessonAudio();
    lessonAudio = new Audio(src);
    lessonAudio.datasetSrc = src;
    lessonAudio.play().catch(() => {});
    if (btnEl) btnEl.textContent = '⏸️ Dừng nghe';
    lessonAudio.onended = () => {
      if (btnEl) btnEl.textContent = '🔊 Nghe giảng';
    };
  },
  toggleAudio(src, btnEl) {
    this.playAudio(src, btnEl);
  },
  awardQuest(questId) {
    const res = rewardsStore.award(questId);
    if (!res.newlyAwarded) return;
    sound.playRewardFanfare();
    playCharVoice(res.quest && res.quest.tutorChar === 'doraemon' ? 'do_correct.mp3' : 'bh_correct.mp3');
    if (stage && stage.spawnBookFireworks) stage.spawnBookFireworks();
    if (stage && stage.syncUnlockedDeskProps) stage.syncUnlockedDeskProps(rewardsStore.getActiveProps());
    refreshRewardsUI();
    updateTutorBar();
    if (res.newlyUnlocked.length > 0) {
      const gift = res.newlyUnlocked[0];
      showToast(`🎆 +1 ⭐ (${res.quest.title}) · Mở khóa quà bàn học: ${gift.icon} ${gift.name}!`, 4600);
    } else {
      showToast(`⭐ Chúc mừng! +1 Ngôi sao: ${res.quest.title} (${rewardsStore.getStars()}/${getMaxStars()} ⭐)`, 3800);
    }
  },
  setStatus(title, body) {
    statusTitle.textContent = title;
    statusBody.textContent = body;
  },
  setControls(items) {
    modelControls.innerHTML = '';
    items.forEach(item => {
      const b = document.createElement('button');
      b.className = 'action-pill' + (item.primary ? ' primary' : '') + (item.active ? ' active' : '');
      b.textContent = item.label;
      b.addEventListener('click', () => {
        sound.playClick();
        item.onClick();
      });
      modelControls.appendChild(b);
    });
  }
};

function renderTOC() {
  const lessons = getActiveLessons();
  tocList.innerHTML = '';
  lessons.forEach((lesson, idx) => {
    const btn = document.createElement('button');
    btn.className = 'toc-item' + (idx === currentPage ? ' active' : '');
    btn.innerHTML = `<strong>${lesson.shortTitle}</strong> · ${lesson.fullTitle}<div class="toc-item-sub">Trang ${idx + 1}/${lessons.length}</div>`;
    btn.addEventListener('click', () => {
      goToPage(idx);
      tocDrawer.classList.remove('open');
    });
    tocList.appendChild(btn);
  });
}

// True consecutive 2-page SGK spreads per lesson (PDF page = Book page + 2; ALWAYS starts on the lesson's Title Page!)
function getLessonSpreads(idx, appCtx) {
  if (activeBookId !== 'tin-hoc-4') return [];
  if (idx === 1) {
    return [
      { label: 'Tr. 5–6', leftImg: 'assets/pages/p7.png', rightImg: 'assets/pages/p8.png' }
    ];
  }
  if (idx === 2) {
    return [
      { label: 'Tr. 7–8', leftImg: 'assets/pages/p9.png', rightImg: 'assets/pages/p10.png' }
    ];
  }
  if (idx === 3) {
    return [
      { label: 'Tr. 34–35', leftImg: 'assets/pages/p36.png', rightImg: 'assets/pages/p37.png' }
    ];
  }
  if (idx === 4) {
    // Bài 9: Spread 1 = Trang 39 | Trang 40; Spread 2 = Trang 41 | Phiếu Đúng/Sai tương tác!
    return [
      { label: 'Tr. 39–40', leftImg: 'assets/pages/p41.png', rightImg: 'assets/pages/p42.png' },
      {
        label: 'Tr. 41 & Bài tập',
        leftImg: 'assets/pages/p43.png',
        rightHTML: `
          <div style="font-size:12px; font-weight:800; letter-spacing:0.08em; color:#7e22ce; margin-bottom:4px;">BÀI 9 · THỰC HÀNH &amp; LUYỆN TẬP</div>
          <h2 style="font-family:'Noto Serif',serif; font-size:24px; color:#1e293b; margin:0 0 8px;">Câu hỏi Đúng / Sai (SGK Tr. 40)</h2>
          <p style="font-size:14px; color:#475569; margin:0 0 14px;">Em hãy chọn <strong>Đúng</strong> hoặc <strong>Sai</strong> cho từng phát biểu dưới đây:</p>
          <div style="display:flex; flex-direction:column; gap:12px;">
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px 14px;">
              <div style="font-weight:700; font-size:14px; margin-bottom:8px;">a) Mỗi trang chiếu có thể có nhiều kiểu hiệu ứng chuyển trang.</div>
              <div style="display:flex; gap:10px;">
                <button class="quiz-opt" data-q="a" data-ok="0" style="flex:1; padding:8px;">Đúng</button>
                <button class="quiz-opt" data-q="a" data-ok="1" style="flex:1; padding:8px;">Sai</button>
              </div>
            </div>
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px 14px;">
              <div style="font-weight:700; font-size:14px; margin-bottom:8px;">b) Trong một bài trình chiếu có thể có nhiều hiệu ứng chuyển trang khác nhau.</div>
              <div style="display:flex; gap:10px;">
                <button class="quiz-opt" data-q="b" data-ok="1" style="flex:1; padding:8px;">Đúng</button>
                <button class="quiz-opt" data-q="b" data-ok="0" style="flex:1; padding:8px;">Sai</button>
              </div>
            </div>
            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px 14px;">
              <div style="font-weight:700; font-size:14px; margin-bottom:8px;">c) Hiệu ứng chuyển trang giúp cho bài thuyết trình sinh động và hấp dẫn hơn.</div>
              <div style="display:flex; gap:10px;">
                <button class="quiz-opt" data-q="c" data-ok="1" style="flex:1; padding:8px;">Đúng</button>
                <button class="quiz-opt" data-q="c" data-ok="0" style="flex:1; padding:8px;">Sai</button>
              </div>
            </div>
          </div>
          <div id="b9-ws-fb" style="margin-top:14px; font-size:14px; font-weight:700; color:#0f766e;"></div>
        `,
        bindRight: (el) => {
          const fb = el.querySelector('#b9-ws-fb');
          el.querySelectorAll('[data-q]').forEach(btn => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const q = btn.dataset.q;
              const ok = btn.dataset.ok === '1';
              el.querySelectorAll(`[data-q="${q}"]`).forEach(b => { b.style.background = ''; b.style.color = ''; });
              btn.style.background = ok ? '#10b981' : '#ef4444';
              btn.style.color = '#ffffff';
              appCtx.sound.playClick();
              fb.style.color = ok ? '#0f766e' : '#dc2626';
              fb.textContent = ok
                ? (q === 'a' ? '✅ Chính xác! Mỗi trang chiếu chỉ dùng được 1 kiểu hiệu ứng chuyển trang duy nhất.' : '✅ Tuyệt vời! Em nắm rất chắc kiến thức Bài 9.')
                : '❌ Chưa chính xác, em xem lại mục Lưu ý ở Trang 40 nhé!';
            });
          });
        }
      }
    ];
  }
  if (idx === 5) {
    // Bài 14: Spread 1 = Book Tr. 63 (BÀI 14 Title!) | Book Tr. 64 (Bảng 4 & Hình 64!); Spread 2 = Book Tr. 65 | Book Tr. 66
    return [
      { label: 'Tr. 63–64', leftImg: 'assets/pages/p65.png', rightImg: 'assets/pages/p66.png' },
      { label: 'Tr. 65–66', leftImg: 'assets/pages/p67.png', rightImg: 'assets/pages/p68.png' }
    ];
  }
  return [];
}

function goToPage(idx) {
  const lessons = getActiveLessons();
  if (idx < 0 || idx >= lessons.length) return;
  stopLessonAudio();
  const prevSpreads = getLessonSpreads(currentPage, appCtx);
  const nextSpreads = getLessonSpreads(idx, appCtx);
  if (idx !== currentPage) {
    sound.playFlip();
    const prevImg = prevSpreads[0]?.rightImg || null;
    const nextImg = nextSpreads[0]?.leftImg || null;
    stage.flipPage(idx > currentPage ? 1 : -1, { frontImg: prevImg, backImg: nextImg, duration: 780 });
  }
  currentPage = idx;
  const lesson = lessons[idx];
  const activeMeta = getActiveBookMeta();
  saveLastRead(window.localStorage, {
    bookId: activeBookId,
    bookTitle: activeMeta ? activeMeta.title : activeBookId,
    pageIdx: idx,
    lessonTitle: lesson ? `${lesson.shortTitle}` : ''
  });
  refreshHomeResumeBtn();

  navLabel.innerHTML = `<span>${lesson.shortTitle}</span> ${lesson.fullTitle}`;
  document.getElementById('btn-prev').disabled = idx === 0;
  document.getElementById('btn-next').disabled = idx === lessons.length - 1;
  document.getElementById('progress-readout').textContent = `${idx + 1} / ${lessons.length} trang`;

  appCtx.setStatus(lesson.statusTitle, lesson.statusBody);
  updateTutorBar();

  let isPopped = false;
  let activeSpread = 0;

  const renderSpread = (spreadIdx, flipDir = 0) => {
    isPopped = false;
    const prevSp = nextSpreads[activeSpread];
    const targetSp = nextSpreads[spreadIdx];
    activeSpread = spreadIdx;
    if (flipDir !== 0) {
      sound.playFlip();
      stage.flipPage(flipDir, {
        frontImg: flipDir > 0 ? prevSp?.rightImg : prevSp?.leftImg,
        backImg: flipDir > 0 ? targetSp?.leftImg : targetSp?.rightImg,
        duration: 780
      });
    }
    stage.showRealBookSpread(
      nextSpreads,
      activeSpread,
      `${lesson.shortTitle} · ${lesson.fullTitle}`,
      popInto3D,
      (newIdx, dir) => renderSpread(newIdx, dir)
    );
    appCtx.setStatus(`${lesson.shortTitle} · ${targetSp.label}`, 'Đang hiển thị cặp trang SGK chuẩn siêu nét. Bấm vào hình trang phải để mô hình 3D từ từ nổi lên!');
    appCtx.setControls([
      {
        label: '✨ Dựng mô hình 3D nổi lên',
        primary: true,
        onClick: popInto3D
      }
    ]);
  };

  const popInto3D = () => {
    if (isPopped) return;
    isPopped = true;
    sound.playFlip();
    appCtx.setStatus(lesson.statusTitle, lesson.statusBody);
    stage.animatePopUp3D(() => {
      lesson.buildModel(stage, appCtx);
    });
    setTimeout(() => {
      if (!isPopped) return;
      const foldBtn = document.createElement('button');
      foldBtn.className = 'action-pill';
      foldBtn.textContent = '📄 Gập về trang SGK';
      foldBtn.addEventListener('click', () => {
        sound.playFlip();
        stage.foldDown3D(() => renderSpread(activeSpread, 0));
      });
      modelControls.appendChild(foldBtn);
    }, 60);
  };

  if (idx === 0 || nextSpreads.length === 0) {
    stage.leftPageEl.classList.remove('book-page-clean');
    stage.leftPageEl.innerHTML = lesson.renderLeftHTML(appCtx);
    stage.leftPageEl.scrollTop = 0;
    if (lesson.bindLeftEvents) lesson.bindLeftEvents(stage.leftPageEl, appCtx);
    stage.animatePopUp3D(() => {
      lesson.buildModel(stage, appCtx);
    });
  } else {
    renderSpread(0, 0);
  }
  renderTOC();
}

document.getElementById('btn-prev').addEventListener('click', () => goToPage(currentPage - 1));
document.getElementById('btn-next').addEventListener('click', () => goToPage(currentPage + 1));

document.getElementById('btn-back-shelf').addEventListener('click', () => {
  sound.playClick();
  sound.setBirdsEnabled(false);
  if (sound.setCicadas) sound.setCicadas(false);
  stopLessonAudio();
  tocDrawer.classList.remove('open');
  if (stage && stage.clearWalkInput) stage.clearWalkInput();
  const winBar = document.getElementById('window-scenic-bar');
  if (winBar) winBar.classList.add('hidden');
  const eatBar = document.getElementById('street-food-eat-bar');
  if (eatBar) eatBar.classList.add('hidden');
  const wp = document.getElementById('walk-pad');
  if (wp) wp.classList.add('hidden');
  readerView.classList.add('hidden');
  shelfView.classList.remove('hidden');
  if (home3D && home3D.resetLaunchZoom) home3D.resetLaunchZoom();
  home3D.setPaused(false);
  refreshHomeProfileUI();
  refreshHomeResumeBtn();
  if (isGridView) renderGrid();
  else renderShelf();
});

document.getElementById('btn-toc').addEventListener('click', () => {
  sound.playClick();
  tocDrawer.classList.toggle('open');
});
document.getElementById('btn-close-toc').addEventListener('click', () => tocDrawer.classList.remove('open'));

const windowScenicBar = document.getElementById('window-scenic-bar');
const btnWindowSash = document.getElementById('btn-window-sash');
const walkPadEl = document.getElementById('walk-pad');
const walkZoneBadgeEl = document.getElementById('walk-zone-badge');

function syncWindowSashBtn() {
  if (!btnWindowSash || !stage || !stage.isWindowOpen) return;
  btnWindowSash.textContent = stage.isWindowOpen() ? '🪟 Đóng cửa kính' : '🪟 Mở cửa kính';
}

function syncWalkZoneUI(zone) {
  if (walkZoneBadgeEl) {
    if (zone === 'town') walkZoneBadgeEl.textContent = '🏘️ Phố Ẩm Thực Gia Lai';
    else if (zone === 'highway') walkZoneBadgeEl.textContent = '☕ Đường Gia Lai & Đồi Cà Phê';
    else if (zone === 'gate') walkZoneBadgeEl.textContent = '🚪 Cổng trường Ia Grai';
    else if (zone === 'veranda') walkZoneBadgeEl.textContent = '🏫 Hành lang Dãy học Khối 4';
    else if (zone === 'door') walkZoneBadgeEl.textContent = '🚪 Cửa chính Lớp 4A';
    else if (zone === 'pool') walkZoneBadgeEl.textContent = '🏊 Bể bơi học sinh';
    else if (zone === 'soccer') walkZoneBadgeEl.textContent = '⚽ Sân bóng mini';
    else if (zone === 'library') walkZoneBadgeEl.textContent = '📚 Thư viện xanh & Vườn em';
    else if (zone === 'courtyard') walkZoneBadgeEl.textContent = '🏫 Sân trường Ia Grai';
    else if (zone === 'window') walkZoneBadgeEl.textContent = '🪟 Cửa sổ sân trường';
    else walkZoneBadgeEl.textContent = '🏠 Trong phòng học Lớp 4A';
  }
  syncWindowSashBtn();
  const isOutdoorZone = zone === 'courtyard' || zone === 'veranda' || zone === 'soccer' || zone === 'pool' || zone === 'gate' || zone === 'town' || zone === 'highway' || zone === 'library';
  const isScenicPreset = stage && (stage.currentPreset === 'window' || stage.currentPreset === 'door' || stage.currentPreset === 'sports' || stage.currentPreset === 'gate' || stage.currentPreset === 'town' || stage.currentPreset === 'food-table' || stage.currentPreset === 'coffee');
  if (isOutdoorZone || isScenicPreset) {
    if (windowScenicBar) windowScenicBar.classList.remove('hidden');
    if (sound.setCicadas) sound.setCicadas(!isRainyWeather && currentTimeOfDay !== 'night');
  } else {
    if (windowScenicBar) windowScenicBar.classList.add('hidden');
    if (sound.setCicadas) sound.setCicadas(false);
  }
  const eatBarEl = document.getElementById('street-food-eat-bar');
  if (eatBarEl && stage && stage.currentPreset !== 'food-table' && zone !== 'town') {
    eatBarEl.classList.add('hidden');
  }
  const btnDoor = document.getElementById('btn-window-door');
  if (btnDoor && stage) {
    btnDoor.textContent = stage.currentPreset === 'door' ? '🏫 Về sân trường' : '🚪 Cửa lớp 4A';
  }
  const btnSports = document.getElementById('btn-window-sports');
  if (btnSports && stage) {
    btnSports.textContent = stage.currentPreset === 'sports' ? '🏫 Về sân trường' : '⚽ Sân bóng & Bể bơi';
  }
  const btnGate = document.getElementById('btn-window-gate');
  if (btnGate && stage) {
    btnGate.textContent = stage.currentPreset === 'gate' ? '🏫 Về sân trường' : '🚪 Cổng trường';
  }
  const btnTown = document.getElementById('btn-window-town');
  if (btnTown && stage) {
    btnTown.textContent = stage.currentPreset === 'town' ? '🏫 Về sân trường' : '🏘️ Phố Gia Lai';
  }
  const btnCoffee = document.getElementById('btn-window-coffee');
  if (btnCoffee && stage) {
    btnCoffee.textContent = stage.currentPreset === 'coffee' ? '🏫 Về sân trường' : '☕ Đồi Cà Phê';
  }
}

function enterWalkModeUI() {
  if (walkPadEl) walkPadEl.classList.remove('hidden');
  if (coverPrompt) coverPrompt.classList.add('hidden');
  const navRoam = document.getElementById('btn-nav-roam');
  if (navRoam) navRoam.classList.add('active');
  syncWalkZoneUI(stage ? stage.currentWalkZone : 'room');
}

function setCamBtn(activeId, mode) {
  ['btn-cam-text', 'btn-cam-model', 'btn-cam-book', 'btn-nav-window', 'btn-nav-roam'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('active', id === activeId);
  });
  const isScenic = mode === 'window' || mode === 'door' || mode === 'sports' || mode === 'gate' || mode === 'town' || mode === 'food-table' || mode === 'coffee';
  const isExplorer = isScenic || mode === 'roam';
  const topWinBtn = document.getElementById('btn-cam-window');
  if (topWinBtn) topWinBtn.classList.toggle('active', isScenic);
  if (windowScenicBar) windowScenicBar.classList.toggle('hidden', !isScenic);
  if (walkPadEl) walkPadEl.classList.toggle('hidden', !isExplorer);
  if (modelControls) modelControls.classList.toggle('hidden', isExplorer);
  const eatBarEl = document.getElementById('street-food-eat-bar');
  if (eatBarEl && mode !== 'food-table') eatBarEl.classList.add('hidden');
  if (coverPrompt) {
    if (isExplorer) coverPrompt.classList.add('hidden');
    else if (stage && !stage.isBookOpen) coverPrompt.classList.remove('hidden');
  }

  sound.playClick();
  if (stage) {
    stage.clearWalkInput();
    stage.setCameraPreset(mode);
  }
  syncWindowSashBtn();
  syncWalkZoneUI(stage ? stage.currentWalkZone : 'room');

  if (mode === 'window') {
    appCtx.setStatus('🪟 Trường TH&THCS Ia Grai', 'Sân trường rộn ràng giờ ra chơi: xoay 360° ngắm Dãy học 9 gian, chạm Trống trường, Thư viện xanh & các bé thú cưng!');
    if (sound.setCicadas) sound.setCicadas(!isRainyWeather && currentTimeOfDay !== 'night');
  } else if (mode === 'door') {
    appCtx.setStatus('🚪 Cửa Lớp 4A ra Hành Lang & Sân Trường', 'Em vừa bước qua cửa gỗ lá sách Lớp 4A ra hành lang tầng 2 Dãy học Khối 4! Dùng WASD / ↑↓←→ để đi dạo xuống cầu thang sân trường!');
    if (sound.setCicadas) sound.setCicadas(!isRainyWeather && currentTimeOfDay !== 'night');
  } else if (mode === 'sports') {
    appCtx.setStatus('⚽ Đá bóng 3v3 & 🏊 Học bơi thật', 'Bấm vào quả bóng để tung cú sút xa vào lưới hoặc chạm bể bơi cổ vũ các bạn nhỏ đang bơi sải, bơi ếch!');
    if (sound.setCicadas) sound.setCicadas(!isRainyWeather && currentTimeOfDay !== 'night');
  } else if (mode === 'gate') {
    appCtx.setStatus('🚪 Cổng Trường TH&THCS Ia Grai', 'Ngắm Cổng trường, Phòng bảo vệ, Nhà để xe học sinh và nhấn phím ↑/W để bước thẳng ra đường 2 làn xem xe công nông!');
    if (sound.setCicadas) sound.setCicadas(!isRainyWeather && currentTimeOfDay !== 'night');
  } else if (mode === 'town') {
    appCtx.setStatus('🏘️ Phố Cổng Trường & Khu Quán Ăn Ia Grai', 'Chạm vào Quán Phở Khô Gia Lai "Hai Tô", Tiệm Trà Sữa & Bánh Mì, Cà Phê Phố Núi và Nhà Sách Cô Lan đối diện cổng trường!');
    if (sound.setCicadas) sound.setCicadas(!isRainyWeather && currentTimeOfDay !== 'night');
  } else if (mode === 'coffee') {
    appCtx.setStatus('☕ Đồi Cà Phê & Núi Rừng Gia Lai', 'Ngắm đường nhựa 2 làn có xe công nông, đường đất đỏ bazan, vườn cà phê chín đỏ, giàn chanh dây và Nhà Rông Tây Nguyên!');
    if (sound.setCicadas) sound.setCicadas(!isRainyWeather && currentTimeOfDay !== 'night');
  } else if (mode === 'roam') {
    appCtx.setStatus('🚶 Chế độ Đi dạo 3D tự do', 'Nhấn ↑↓←→ / WASD đi quanh sân trường, qua Cổng trường ra đường lớn ngắm xe công nông và đồi cà phê!');
  } else {
    if (sound.setCicadas) sound.setCicadas(false);
    const activeLesson = getActiveLessons()[currentPage];
    if (activeLesson) appCtx.setStatus(activeLesson.statusTitle, activeLesson.statusBody);
  }
}
document.getElementById('btn-cam-text').addEventListener('click', () => setCamBtn('btn-cam-text', 'text'));
document.getElementById('btn-cam-model').addEventListener('click', () => setCamBtn('btn-cam-model', 'model'));
document.getElementById('btn-cam-book').addEventListener('click', () => setCamBtn('btn-cam-book', 'book'));
const btnCamWinTop = document.getElementById('btn-cam-window');
const btnNavWin = document.getElementById('btn-nav-window');
const btnNavRoam = document.getElementById('btn-nav-roam');
const toggleWindowScenic = () => {
  if (stage && (stage.currentPreset === 'window' || stage.currentPreset === 'door' || stage.currentPreset === 'sports' || stage.currentPreset === 'gate' || stage.currentPreset === 'town' || stage.currentPreset === 'food-table' || stage.currentPreset === 'coffee')) setCamBtn('btn-cam-book', 'book');
  else setCamBtn('btn-nav-window', 'window');
};
const toggleRoamMode = () => {
  if (stage && stage.currentPreset === 'roam') setCamBtn('btn-cam-book', 'book');
  else setCamBtn('btn-nav-roam', 'roam');
};
if (btnCamWinTop) btnCamWinTop.addEventListener('click', toggleWindowScenic);
if (btnNavWin) btnNavWin.addEventListener('click', toggleWindowScenic);
if (btnNavRoam) btnNavRoam.addEventListener('click', toggleRoamMode);
const btnWindowDoor = document.getElementById('btn-window-door');
if (btnWindowDoor) {
  btnWindowDoor.addEventListener('click', () => {
    if (stage && stage.currentPreset === 'door') setCamBtn('btn-nav-window', 'window');
    else setCamBtn('btn-nav-window', 'door');
  });
}
const btnWindowSports = document.getElementById('btn-window-sports');
if (btnWindowSports) {
  btnWindowSports.addEventListener('click', () => {
    if (stage && stage.currentPreset === 'sports') setCamBtn('btn-nav-window', 'window');
    else setCamBtn('btn-nav-window', 'sports');
  });
}
const btnWindowGate = document.getElementById('btn-window-gate');
if (btnWindowGate) {
  btnWindowGate.addEventListener('click', () => {
    if (stage && stage.currentPreset === 'gate') setCamBtn('btn-nav-window', 'window');
    else setCamBtn('btn-nav-window', 'gate');
  });
}
const btnWindowTown = document.getElementById('btn-window-town');
if (btnWindowTown) {
  btnWindowTown.addEventListener('click', () => {
    if (stage && stage.currentPreset === 'town') setCamBtn('btn-nav-window', 'window');
    else setCamBtn('btn-nav-window', 'town');
  });
}
const btnWindowCoffee = document.getElementById('btn-window-coffee');
if (btnWindowCoffee) {
  btnWindowCoffee.addEventListener('click', () => {
    if (stage && stage.currentPreset === 'coffee') setCamBtn('btn-nav-window', 'window');
    else setCamBtn('btn-nav-window', 'coffee');
  });
}

// ================= GIA LAI STREET FOOD ORDERING & LIVE 3D EATING (FOODSJS) =================
const sfModal = document.getElementById('street-food-modal');
const sfMenuGrid = document.getElementById('sf-menu-grid');
const sfWalletEl = document.getElementById('sf-wallet-amount');
const sfEatBar = document.getElementById('street-food-eat-bar');
const sfEatEmoji = document.getElementById('sf-eat-emoji');
const sfEatName = document.getElementById('sf-eat-name');
const sfEatSub = document.getElementById('sf-eat-sub');
const btnSfBite = document.getElementById('btn-sf-bite');

function formatVND(v) {
  return `${Number(v || 0).toLocaleString('vi-VN')}đ`;
}

function renderStreetFoodModal(featuredId = null) {
  if (!stage || !stage.streetFoodShop || !sfMenuGrid) return;
  const shop = stage.streetFoodShop;
  if (sfWalletEl) sfWalletEl.textContent = formatVND(shop.getBalance());
  const menu = shop.getMenu();
  sfMenuGrid.innerHTML = menu.map((item) => `
    <div class="sf-dish-card ${item.id === featuredId ? 'is-featured' : ''}">
      <div>
        <div class="sf-dish-head">
          <span class="sf-dish-emoji">${item.icon}</span>
          <span class="sf-dish-price">${formatVND(item.price)}</span>
        </div>
        <div class="sf-dish-shop" style="margin-top:6px;">${item.shop}</div>
        <div class="sf-dish-title">${item.name}</div>
        <div class="sf-dish-desc" style="margin-top:4px;">${item.desc}</div>
      </div>
      <button type="button" class="sf-buy-btn" data-buy-dish="${item.id}">🛒 Mua &amp; Bày lên bàn 3D</button>
    </div>
  `).join('');

  sfMenuGrid.querySelectorAll('[data-buy-dish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.buyDish;
      sound.playClick();
      const res = shop.orderDish(id);
      if (sfModal) sfModal.classList.add('hidden');
      if (windowScenicBar) windowScenicBar.classList.remove('hidden');
      if (walkPadEl) walkPadEl.classList.remove('hidden');
      if (coverPrompt) coverPrompt.classList.add('hidden');
      if (sfEatBar && res && res.order) {
        const it = res.order.item;
        if (sfEatEmoji) sfEatEmoji.textContent = it.icon;
        if (sfEatName) sfEatName.textContent = it.name;
        if (sfEatSub) sfEatSub.textContent = `Còn 100% trên bàn · Ví còn ${formatVND(res.balance)}`;
        if (btnSfBite) {
          btnSfBite.disabled = false;
          btnSfBite.textContent = '🍴 Ăn một miếng';
        }
        sfEatBar.classList.remove('hidden');
      }
      appCtx.setStatus(
        `${res.order.item.icon} Đã dọn ${res.order.item.name}`,
        'Món ăn 3D FoodsJS vừa được bày nóng hổi lên bàn trước quán! Bấm "🍴 Ăn một miếng" để thưởng thức trực tiếp!'
      );
      showToast(
        res.bonusGranted
          ? `🎁 Tặng thêm 60.000đ thưởng chăm học & dọn ngay ${res.order.item.icon} ${res.order.item.name} lên bàn!`
          : `🍽️ Chủ quán vừa bưng ${res.order.item.icon} ${res.order.item.name} nóng hổi ra bàn cho em!`,
        4000
      );
    });
  });
}

function openStreetFoodModal(featuredId = 'pho') {
  if (!stage || !stage.streetFoodShop || !sfModal) return;
  sound.playClick();
  renderStreetFoodModal(featuredId);
  sfModal.classList.remove('hidden');
}

const btnStreetFood = document.getElementById('btn-street-food');
if (btnStreetFood) btnStreetFood.addEventListener('click', () => openStreetFoodModal('pho'));
const btnCloseSf = document.getElementById('btn-close-street-food');
if (btnCloseSf && sfModal) btnCloseSf.addEventListener('click', () => sfModal.classList.add('hidden'));
if (sfModal) {
  sfModal.addEventListener('click', (e) => {
    if (e.target === sfModal) sfModal.classList.add('hidden');
  });
}
const btnSfTopup = document.getElementById('btn-sf-topup');
if (btnSfTopup) {
  btnSfTopup.addEventListener('click', () => {
    if (!stage || !stage.streetFoodShop) return;
    sound.playRewardFanfare();
    const bal = stage.streetFoodShop.addBonusMoney(50000);
    if (sfWalletEl) sfWalletEl.textContent = formatVND(bal);
    showToast(`⭐ +50.000đ thưởng học tốt! Ví ăn vặt của em hiện có ${formatVND(bal)}!`);
  });
}
if (btnSfBite) {
  btnSfBite.addEventListener('click', () => {
    if (!stage || !stage.streetFoodShop) return;
    sound.playClick();
    const state = stage.streetFoodShop.takeBite();
    const pct = Math.round(state.left * 100);
    if (state.finished) {
      if (sfEatSub) sfEatSub.textContent = 'Đã ăn hết sạch! Ngon tuyệt cú mèo! 😋';
      btnSfBite.disabled = true;
      btnSfBite.textContent = '😋 Đã ăn no';
      showToast(`😋 Chà, ngon quá! Em đã thưởng thức hết sạch ${state.item.icon} ${state.item.name}!`);
    } else {
      if (sfEatSub) sfEatSub.textContent = `Đang thưởng thức · Còn ${pct}% trên đĩa 3D`;
      showToast(`🍴 Măm măm! ${state.item.icon} ${state.item.name} giòn thơm đậm vị phố núi Gia Lai!`);
    }
  });
}
const btnSfMore = document.getElementById('btn-sf-more');
if (btnSfMore) btnSfMore.addEventListener('click', () => openStreetFoodModal());
const btnSfRoam = document.getElementById('btn-sf-roam');
if (btnSfRoam) {
  btnSfRoam.addEventListener('click', () => {
    if (sfEatBar) sfEatBar.classList.add('hidden');
    setCamBtn('btn-nav-window', 'town');
  });
}

// Holdable on-screen D-pad controls for mouse/touch roaming
document.querySelectorAll('.walk-key[data-walk]').forEach((btn) => {
  const dir = btn.dataset.walk;
  const start = (e) => {
    e.preventDefault();
    btn.classList.add('pressed');
    if (stage && stage.setWalkInput) stage.setWalkInput(dir, true);
  };
  const stop = () => {
    btn.classList.remove('pressed');
    if (stage && stage.setWalkInput) stage.setWalkInput(dir, false);
  };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('pointerleave', stop);
});
const btnWalkReset = document.getElementById('btn-walk-reset');
if (btnWalkReset) btnWalkReset.addEventListener('click', () => setCamBtn('btn-cam-book', 'book'));

if (btnWindowSash) {
  btnWindowSash.addEventListener('click', () => {
    if (stage && stage.setWindowOpen && stage.isWindowOpen) {
      stage.setWindowOpen(!stage.isWindowOpen());
      syncWindowSashBtn();
    }
  });
}
const btnSchoolBell = document.getElementById('btn-school-bell');
if (btnSchoolBell) {
  btnSchoolBell.addEventListener('click', () => {
    if (stage && stage.triggerSchoolDrum) {
      stage.triggerSchoolDrum();
    } else {
      if (sound.playSchoolBell) sound.playSchoolBell();
      showToast('🥁 Tùng! Tùng! Tùng! Tiếng trống trường giờ ra chơi vang lên!');
    }
  });
}
const btnWindowBack = document.getElementById('btn-window-back');
if (btnWindowBack) btnWindowBack.addEventListener('click', () => setCamBtn('btn-cam-book', 'book'));

const btnToggleStatus = document.getElementById('btn-toggle-status');
btnToggleStatus.addEventListener('click', () => {
  const hidden = statusCard.classList.toggle('hidden');
  btnToggleStatus.textContent = hidden ? '👁️ Hiện thông báo' : '👁️ Ẩn thông báo';
});

const btnTutorVoice = document.getElementById('btn-tutor-voice');
if (btnTutorVoice) {
  btnTutorVoice.addEventListener('click', () => {
    const hint = getTutorHintForContext(activeBookId, currentPage, rewardsStore.state);
    playCharVoice(hint.char === 'doraemon' ? (hint.done ? 'do_correct.mp3' : 'do_tip.mp3') : (hint.done ? 'bh_correct.mp3' : 'bh_hello.mp3'));
    showToast(`${hint.speaker}: ${hint.text}`, 4200);
  });
}

const btnSfx = document.getElementById('btn-sfx');
const sfxCheckbox = document.getElementById('sfx-checkbox');
function syncSfx(enabled) {
  sound.sfxEnabled = enabled;
  btnSfx.classList.toggle('active', enabled);
  btnSfx.textContent = enabled ? '🔊' : '🔇';
  sfxCheckbox.checked = enabled;
  if (!enabled) {
    sound.setBirdsEnabled(false);
    if (sound.setCicadas) sound.setCicadas(false);
  } else if (!isRainyWeather && currentTimeOfDay !== 'night' && readerView && !readerView.classList.contains('hidden')) {
    sound.setBirdsEnabled(true, true);
  }
}
btnSfx.addEventListener('click', () => syncSfx(!sound.sfxEnabled));
sfxCheckbox.addEventListener('change', (e) => syncSfx(e.target.checked));

document.getElementById('btn-settings').addEventListener('click', () => settingsModal.classList.remove('hidden'));
document.getElementById('btn-close-settings').addEventListener('click', () => settingsModal.classList.add('hidden'));

// ================= TIME-OF-DAY CYCLE (SÁNG / HOÀNG HÔN / ĐÊM) =================
const timeToggleBtn = document.getElementById('btn-time-toggle');
const windowTimeBtn = document.getElementById('btn-window-time');
const TIME_ORDER = ['day', 'sunset', 'night'];
const TIME_LABELS = { day: '🌅 Sáng', sunset: '🌇 Hoàng hôn', night: '🌙 Ban đêm' };
let currentTimeOfDay = 'day';

function applyTimeOfDay(mode) {
  currentTimeOfDay = TIME_ORDER.includes(mode) ? mode : 'day';
  if (stage && stage.setTimeOfDay) stage.setTimeOfDay(currentTimeOfDay);
  if (timeToggleBtn) {
    timeToggleBtn.textContent = TIME_LABELS[currentTimeOfDay];
    timeToggleBtn.classList.toggle('active', currentTimeOfDay !== 'day');
  }
  if (currentTimeOfDay === 'night') {
    sound.setBirdsEnabled(false);
    if (sound.setCicadas) sound.setCicadas(false);
  } else if (!isRainyWeather && !readerView.classList.contains('hidden')) {
    sound.setBirdsEnabled(true, true);
    if (stage && stage.currentPreset === 'window' && sound.setCicadas) sound.setCicadas(true);
  }
}

function cycleTimeOfDay() {
  sound.playClick();
  const next = TIME_ORDER[(TIME_ORDER.indexOf(currentTimeOfDay) + 1) % TIME_ORDER.length];
  applyTimeOfDay(next);
  if (next === 'night') {
    showToast('🌙 Ban đêm: Đèn bàn học bật sáng ấm áp, cửa sổ trường lên đèn & đom đóm bay ngoài sân!');
  } else if (next === 'sunset') {
    showToast('🌇 Hoàng hôn ấm áp phủ nắng vàng rực rỡ lên bàn học 3D!');
  } else {
    showToast('🌅 Buổi sáng trong lành đã trở lại!');
  }
}
if (timeToggleBtn) timeToggleBtn.addEventListener('click', cycleTimeOfDay);
if (windowTimeBtn) windowTimeBtn.addEventListener('click', cycleTimeOfDay);

// ================= WEATHER CONTROLLER =================
const weatherBtn = document.getElementById('btn-weather-toggle');
let isRainyWeather = false;
function applyWeatherMode(rainy, syncAmbient = true) {
  isRainyWeather = !!rainy;
  if (stage && stage.setWeather) stage.setWeather(isRainyWeather ? 'rain' : 'sun');
  if (weatherBtn) {
    weatherBtn.textContent = isRainyWeather ? '🌧️ Mưa' : '☀️ Nắng';
    weatherBtn.classList.toggle('active', isRainyWeather);
  }
  if (syncAmbient) {
    const ambSel = document.getElementById('ambient-select');
    if (isRainyWeather) {
      sound.setBirdsEnabled(false);
      if (sound.setCicadas) sound.setCicadas(false);
      sound.setAmbient('rain');
      if (ambSel) ambSel.value = 'rain';
    } else {
      sound.setAmbient('off');
      if (currentTimeOfDay !== 'night') sound.setBirdsEnabled(true, true);
      if (ambSel) ambSel.value = 'off';
    }
  } else {
    sound.setBirdsEnabled(!isRainyWeather && currentTimeOfDay !== 'night', !isRainyWeather);
  }
}
if (weatherBtn) {
  weatherBtn.addEventListener('click', () => {
    sound.playClick();
    applyWeatherMode(!isRainyWeather, true);
  });
}

// ================= STAR REWARDS & UNLOCKABLE 3D DESK PROPS MODAL =================
const rewardsModal = document.getElementById('rewards-modal');
const rewardsCountEl = document.getElementById('rewards-count');
const rewardsPropsGrid = document.getElementById('rewards-props-grid');
const rewardsQuestsList = document.getElementById('rewards-quests-list');
const rewardsSummarySub = document.getElementById('rewards-summary-sub');

function refreshRewardsUI() {
  const stars = rewardsStore.getStars();
  const maxStars = getMaxStars();
  if (stage && stage._roomPropsCtrl && stage._roomPropsCtrl.updateCertificateStars) {
    stage._roomPropsCtrl.updateCertificateStars(stars);
  }
  refreshHomeProfileUI();
  if (rewardsCountEl) rewardsCountEl.textContent = `${stars}/${maxStars}`;
  if (rewardsSummarySub) {
    rewardsSummarySub.textContent = `Em đang có ${stars}/${maxStars} ⭐ · Mở khóa ${getUnlockedPropIds(rewardsStore.state).length}/${DESK_REWARDS.length} món quà bàn học 3D!`;
  }

  const unlocked = new Set(getUnlockedPropIds(rewardsStore.state));
  const active = new Set(rewardsStore.getActiveProps());

  if (rewardsPropsGrid) {
    rewardsPropsGrid.innerHTML = DESK_REWARDS.map((prop) => {
      const isUnlocked = unlocked.has(prop.id);
      const isEquipped = active.has(prop.id);
      return `
        <div class="reward-prop-card ${isUnlocked ? 'unlocked' : 'locked'}">
          <div class="reward-prop-top">
            <span>${prop.icon}</span>
            <span class="reward-prop-req">${isUnlocked ? '✅ Đã mở' : `🔒 Cần ${prop.starsRequired} ⭐`}</span>
          </div>
          <div class="reward-prop-name">${prop.name}</div>
          <div class="reward-prop-desc">${prop.desc}</div>
          <button class="reward-prop-btn ${isEquipped ? 'equipped' : ''}" data-prop-id="${prop.id}" ${isUnlocked ? '' : 'disabled'}>
            ${!isUnlocked ? `Cần thêm ${prop.starsRequired - stars} ⭐` : (isEquipped ? '✨ Đang đặt trên bàn' : 'Đặt lên bàn học 3D')}
          </button>
        </div>
      `;
    }).join('');

    rewardsPropsGrid.querySelectorAll('[data-prop-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        rewardsStore.toggleProp(btn.dataset.propId);
        sound.playClick();
        if (stage && stage.syncUnlockedDeskProps) {
          stage.syncUnlockedDeskProps(rewardsStore.getActiveProps());
        }
        refreshRewardsUI();
      });
    });
  }

  const completed = new Set(rewardsStore.state.completedQuests || []);
  if (rewardsQuestsList) {
    rewardsQuestsList.innerHTML = QUESTS.map((q) => {
      const done = completed.has(q.id);
      return `
        <div class="reward-quest-row ${done ? 'done' : ''}">
          <div class="reward-quest-icon">${done ? '⭐' : '🎯'}</div>
          <div style="flex:1;">
            <div style="font-size:13px; font-weight:800; color:#0f172a;">${q.title}</div>
            <div style="font-size:11.5px; color:#64748b;">${q.hint}</div>
          </div>
          <span style="font-size:11.5px; font-weight:800; color:${done ? '#15803d' : '#b45309'};">${done ? 'Đã đạt' : '+1 ⭐'}</span>
        </div>
      `;
    }).join('');
  }
}

const btnRewards = document.getElementById('btn-rewards');
const btnCloseRewards = document.getElementById('btn-close-rewards');
if (btnRewards && rewardsModal) {
  btnRewards.addEventListener('click', () => {
    sound.playClick();
    refreshRewardsUI();
    rewardsModal.classList.remove('hidden');
  });
}
if (btnCloseRewards && rewardsModal) {
  btnCloseRewards.addEventListener('click', () => rewardsModal.classList.add('hidden'));
}
refreshRewardsUI();

document.getElementById('ambient-select').addEventListener('change', (e) => {
  sound.setAmbient(e.target.value);
  applyWeatherMode(e.target.value === 'rain', false);
});
const petModeSel = document.getElementById('pet-mode-select');
if (petModeSel) {
  petModeSel.addEventListener('change', (e) => {
    window.__petMode = e.target.value;
    sound.playClick();
  });
}

let pomoSeconds = 25 * 60;
let pomoTimer = null;
const pomoTimeEl = document.getElementById('pomo-time');
function updatePomoText() {
  const m = String(Math.floor(pomoSeconds / 60)).padStart(2, '0');
  const s = String(pomoSeconds % 60).padStart(2, '0');
  pomoTimeEl.textContent = `${m}:${s}`;
}
document.getElementById('btn-pomo-toggle').addEventListener('click', (e) => {
  if (pomoTimer) {
    clearInterval(pomoTimer);
    pomoTimer = null;
    e.target.textContent = 'Bắt đầu';
  } else {
    e.target.textContent = 'Tạm dừng';
    pomoTimer = setInterval(() => {
      if (pomoSeconds > 0) pomoSeconds--;
      updatePomoText();
    }, 1000);
  }
});
document.getElementById('btn-pomo-reset').addEventListener('click', () => {
  pomoSeconds = 25 * 60;
  updatePomoText();
});

// Expose non-invasive hooks for automated browser verification & quick testing
window.__sb3d = {
  setTimeOfDay: applyTimeOfDay,
  setWeather: (w) => applyWeatherMode(w === 'rain', false),
  setCamera: (m) => setCamBtn(m === 'window' ? 'btn-nav-window' : `btn-cam-${m}`, m),
  awardQuest: (id) => appCtx.awardQuest(id),
  getStage: () => stage,
  getRewardsState: () => rewardsStore.state
};
