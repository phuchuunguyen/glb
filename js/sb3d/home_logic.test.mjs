import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeVi,
  filterBooks,
  pickDefaultActiveIndex,
  buildLessonIndex,
  searchCatalog,
  saveLastRead,
  loadLastRead,
  computeShelfTransform,
  computeBookProgress,
  computeNextStreak,
  syncStudyStreak,
  toggleBookVote,
  getBookVoteStatus,
  getNextRewardHint
} from './home_logic.js';

const SAMPLE_BOOKS = [
  { id: 'am-nhac', title: 'Âm nhạc', sub: 'NGHỆ THUẬT', meta: 'SẮP RA MẮT', group: 'xa-hoi', live: false },
  { id: 'tin-hoc-3', title: 'Tin học 3', sub: 'TIN HỌC', meta: 'ĐÈN GIAO THÔNG & BÀN PHÍM', group: 'tin', live: true },
  { id: 'toan-4', title: 'Toán học', sub: 'BẮT BUỘC', meta: 'SẮP RA MẮT', group: 'bat-buoc', live: false },
  { id: 'tin-hoc-4', title: 'Tin học 4', sub: 'TIN HỌC', meta: '5 BÀI 3D · PHÒNG SCRATCH 3.0', group: 'tin', live: true },
  { id: 'tin-hoc-5', title: 'Tin học 5', sub: 'TIN HỌC', meta: 'RÔ-BỐT MÊ CUNG & ĐỊA CẦU INTERNET', group: 'tin', live: true }
];

const SAMPLE_LESSONS = {
  'tin-hoc-3': [
    { shortTitle: 'Mục lục', fullTitle: 'Mục lục 3D' },
    { shortTitle: 'Bài 1', fullTitle: 'Thông tin và quyết định', statusBody: 'Ngã tư đèn giao thông 3D' },
    { shortTitle: 'Bài 7', fullTitle: 'Luyện gõ bàn phím 10 ngón', statusBody: 'Gõ phím thực tế' }
  ],
  'tin-hoc-4': [
    { shortTitle: 'Mục lục', fullTitle: 'Mục lục 3D' },
    { shortTitle: 'Bài 1', fullTitle: 'Phần cứng và phần mềm', statusBody: 'Khám phá bộ máy tính PC 3D' },
    { shortTitle: 'Bài 9', fullTitle: 'Hiệu ứng chuyển trang', statusBody: 'Rạp hiệu ứng trình chiếu' },
    { shortTitle: 'Bài 14', fullTitle: 'Lập trình Scratch 3.0', statusBody: 'Game Bắt Sao tương tác' }
  ],
  'tin-hoc-5': [
    { shortTitle: 'Mục lục', fullTitle: 'Mục lục 3D' },
    { shortTitle: 'Bài 1', fullTitle: 'Rô-bốt vượt mê cung', statusBody: 'Điều khiển rô-bốt 3D' },
    { shortTitle: 'Bài 8', fullTitle: 'Tìm kiếm thông tin trên Internet', statusBody: 'Địa cầu Internet vệ tinh' }
  ]
};

function makeMemStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); }
  };
}

test('normalizeVi strips Vietnamese diacritics and đ cleanly', () => {
  assert.equal(normalizeVi('Đèn giao thông · Bài 14'), 'den giao thong · bai 14');
  assert.equal(normalizeVi('  Rô-bốt   Mê cung '), 'ro-bot me cung');
});

test('filterBooks filters accurately by category group and preserves all on "all"', () => {
  assert.equal(filterBooks(SAMPLE_BOOKS, 'all').length, 5);
  assert.deepEqual(
    filterBooks(SAMPLE_BOOKS, 'tin').map((b) => b.id),
    ['tin-hoc-3', 'tin-hoc-4', 'tin-hoc-5']
  );
  assert.deepEqual(
    filterBooks(SAMPLE_BOOKS, 'bat-buoc').map((b) => b.id),
    ['toan-4']
  );
});

test('pickDefaultActiveIndex prefers Tin học 4 for all/tin and matching book for other groups', () => {
  assert.equal(pickDefaultActiveIndex(SAMPLE_BOOKS, 'all'), 3);
  assert.equal(pickDefaultActiveIndex(SAMPLE_BOOKS, 'tin'), 3);
  assert.equal(pickDefaultActiveIndex(SAMPLE_BOOKS, 'bat-buoc'), 2);
  assert.equal(pickDefaultActiveIndex(SAMPLE_BOOKS, 'xa-hoi'), 0);
});

test('searchCatalog finds both books and lessons regardless of Vietnamese accents', () => {
  const lessonIndex = buildLessonIndex(SAMPLE_BOOKS, SAMPLE_LESSONS);
  assert.equal(lessonIndex.length, 7);

  const resScratch = searchCatalog(SAMPLE_BOOKS, lessonIndex, 'scratch');
  assert.equal(resScratch.books[0].id, 'tin-hoc-4');
  assert.equal(resScratch.lessons[0].shortTitle, 'Bài 14');

  const resTraffic = searchCatalog(SAMPLE_BOOKS, lessonIndex, 'den giao thong');
  assert.equal(resTraffic.books[0].id, 'tin-hoc-3');
  assert.equal(resTraffic.lessons[0].bookId, 'tin-hoc-3');
  assert.equal(resTraffic.lessons[0].pageIdx, 1);

  const resBai9 = searchCatalog(SAMPLE_BOOKS, lessonIndex, 'bai 9');
  assert.equal(resBai9.lessons.length, 1);
  assert.equal(resBai9.lessons[0].bookId, 'tin-hoc-4');
  assert.equal(resBai9.lessons[0].pageIdx, 2);

  const resEmpty = searchCatalog(SAMPLE_BOOKS, lessonIndex, '   ');
  assert.equal(resEmpty.books.length, 0);
  assert.equal(resEmpty.lessons.length, 0);
});

test('saveLastRead & loadLastRead roundtrip cleanly and reject non-live/corrupt entries', () => {
  const storage = makeMemStorage();
  assert.equal(loadLastRead(storage, SAMPLE_BOOKS), null);

  const ok = saveLastRead(storage, {
    bookId: 'tin-hoc-4',
    bookTitle: 'Tin học 4',
    pageIdx: 4,
    lessonTitle: 'Bài 9 · Hiệu ứng chuyển trang',
    updatedAt: 1700000000000
  });
  assert.equal(ok, true);

  const loaded = loadLastRead(storage, SAMPLE_BOOKS);
  assert.equal(loaded.bookId, 'tin-hoc-4');
  assert.equal(loaded.pageIdx, 4);
  assert.equal(loaded.lessonTitle, 'Bài 9 · Hiệu ứng chuyển trang');

  // Non-live book should be rejected when catalog is passed
  saveLastRead(storage, { bookId: 'toan-4', bookTitle: 'Toán học', pageIdx: 1 });
  assert.equal(loadLastRead(storage, SAMPLE_BOOKS), null);

  // Corrupt JSON should fail gracefully
  storage.setItem('nhp_sb3d_last_read_v1', '{broken');
  assert.equal(loadLastRead(storage, SAMPLE_BOOKS), null);
});

test('computeShelfTransform centers active book analytically across responsive sizes', () => {
  const shiftDesktop = computeShelfTransform({
    activeIndex: 10,
    wrapWidth: 1440,
    spineWidth: 58,
    activeWidth: 268,
    gap: 5,
    activeMargin: 26,
    padLeft: 40
  });
  // activeCenter = 40 + 10*(63) + 26 + 134 = 830; 720 - 830 = -110
  assert.equal(shiftDesktop, -110);

  const shiftLaptop = computeShelfTransform({
    activeIndex: 10,
    wrapWidth: 1366,
    spineWidth: 52,
    activeWidth: 224,
    gap: 4,
    activeMargin: 20,
    padLeft: 32
  });
  // activeCenter = 32 + 10*(56) + 20 + 112 = 724; 683 - 724 = -41
  assert.equal(shiftLaptop, -41);
});

test('computeBookProgress calculates completed quests and percentage per live book', () => {
  const quests = [
    { id: 'tin4-b1', bookId: 'tin-hoc-4' },
    { id: 'tin4-b2', bookId: 'tin-hoc-4' },
    { id: 'tin4-b8', bookId: 'tin-hoc-4' },
    { id: 'tin4-b9', bookId: 'tin-hoc-4' },
    { id: 'tin4-b14', bookId: 'tin-hoc-4' },
    { id: 'tin3-b1', bookId: 'tin-hoc-3' }
  ];
  assert.deepEqual(computeBookProgress('tin-hoc-4', quests, ['tin4-b1', 'tin4-b9']), {
    done: 2,
    total: 5,
    pct: 40
  });
  assert.deepEqual(computeBookProgress('tin-hoc-3', quests, ['tin3-b1']), {
    done: 1,
    total: 1,
    pct: 100
  });
  assert.deepEqual(computeBookProgress('toan-4', quests, []), {
    done: 0,
    total: 0,
    pct: 0
  });
});

test('computeNextStreak and syncStudyStreak advance on consecutive days without same-day double counting', () => {
  const storage = makeMemStorage();
  assert.deepEqual(syncStudyStreak(storage, '2026-05-10'), { count: 1, lastDate: '2026-05-10' });
  // Same day does not double count
  assert.deepEqual(syncStudyStreak(storage, '2026-05-10'), { count: 1, lastDate: '2026-05-10' });
  // Next day increments
  assert.deepEqual(syncStudyStreak(storage, '2026-05-11'), { count: 2, lastDate: '2026-05-11' });
  // Skipping a day resets to 1
  assert.deepEqual(computeNextStreak({ count: 5, lastDate: '2026-05-11' }, '2026-05-13'), {
    count: 1,
    lastDate: '2026-05-13'
  });
});

test('toggleBookVote increments/decrements upcoming book votes and persists', () => {
  const storage = makeMemStorage();
  const initial = getBookVoteStatus('toan-4', []);
  assert.equal(initial.voted, false);

  const afterVote = toggleBookVote(storage, 'toan-4');
  assert.equal(afterVote.voted, true);
  assert.equal(afterVote.count, initial.count + 1);

  const afterUnvote = toggleBookVote(storage, 'toan-4');
  assert.equal(afterUnvote.voted, false);
  assert.equal(afterUnvote.count, initial.count);
});

test('getNextRewardHint returns the lowest locked desk reward or null when maxed', () => {
  const rewards = [
    { id: 'rocket', name: 'Tên lửa', starsRequired: 1 },
    { id: 'trophy', name: 'Cúp Vàng', starsRequired: 2 },
    { id: 'bonsai', name: 'Bonsai', starsRequired: 3 }
  ];
  assert.equal(getNextRewardHint(0, rewards).id, 'rocket');
  assert.equal(getNextRewardHint(1, rewards).id, 'trophy');
  assert.equal(getNextRewardHint(3, rewards), null);
});

