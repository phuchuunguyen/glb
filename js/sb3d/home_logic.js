/**
 * Pure, DOM-free logic for the Home 3D Bookshelf (#shelf-view):
 * - Vietnamese diacritic-insensitive catalog search across books & lessons
 * - Category filtering with active book snapping
 * - Continue-reading persistence (localStorage safe wrapper)
 * - Responsive bookshelf horizontal centering math
 */

export const LAST_READ_STORAGE_KEY = 'nhp_sb3d_last_read_v1';

/**
 * Normalize Vietnamese text for accent-insensitive search matching.
 * Handles đ/Đ and combining diacritics cleanly.
 */
export function normalizeVi(text) {
  if (!text) return '';
  return String(text)
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Return books matching a category filter ('all', 'tin', 'bat-buoc', 'tu-nhien', 'xa-hoi').
 */
export function filterBooks(books, group = 'all') {
  if (!Array.isArray(books)) return [];
  if (!group || group === 'all') return books.slice();
  return books.filter((b) => b.group === group);
}

/**
 * Pick the best active book index when switching category filter.
 * Prefers Tin học 4 for 'all'/'tin', otherwise prefers the first live book in that group,
 * falling back to the first matching book in that group.
 */
export function pickDefaultActiveIndex(books, group = 'all') {
  if (!Array.isArray(books) || books.length === 0) return 0;
  if (!group || group === 'all' || group === 'tin') {
    const tin4 = books.findIndex((b) => b.id === 'tin-hoc-4');
    if (tin4 >= 0) return tin4;
  }
  const liveMatch = books.findIndex((b) => b.group === group && b.live);
  if (liveMatch >= 0) return liveMatch;
  const anyMatch = books.findIndex((b) => b.group === group);
  return anyMatch >= 0 ? anyMatch : 0;
}

/**
 * Build a flat searchable lesson index from BOOK_LESSONS + BOOKS.
 * Skips page 0 (Mục lục) only if requested, defaults to including actual lesson pages (idx >= 1).
 */
export function buildLessonIndex(books, bookLessonsMap) {
  const index = [];
  if (!Array.isArray(books) || !bookLessonsMap) return index;

  for (const book of books) {
    const lessons = bookLessonsMap[book.id];
    if (!Array.isArray(lessons)) continue;
    lessons.forEach((lesson, pageIdx) => {
      if (pageIdx === 0) return; // Skip table-of-contents cover spread
      index.push({
        bookId: book.id,
        bookTitle: book.title,
        pageIdx,
        shortTitle: lesson.shortTitle || `Bài ${pageIdx}`,
        fullTitle: lesson.fullTitle || '',
        statusBody: lesson.statusBody || ''
      });
    });
  }
  return index;
}

/**
 * Search across BOTH books and individual lessons with Vietnamese diacritic insensitivity.
 * Returns { books: Book[], lessons: LessonIndexEntry[] } capped for crisp dropdown UX.
 */
export function searchCatalog(books, lessonIndex, rawQuery, limits = { books: 5, lessons: 6 }) {
  const q = normalizeVi(rawQuery);
  if (!q) return { books: [], lessons: [] };

  const tokens = q.split(' ').filter(Boolean);
  const matchesAllTokens = (haystack) => tokens.every((tk) => haystack.includes(tk));

  const matchedBooks = [];
  for (const b of (books || [])) {
    const hay = normalizeVi(`${b.title} ${b.sub || ''} ${b.meta || ''} ${b.group || ''}`);
    if (matchesAllTokens(hay)) {
      const exactStart = normalizeVi(b.title).startsWith(q) ? 2 : 0;
      const liveBoost = b.live ? 1 : 0;
      matchedBooks.push({ item: b, score: exactStart + liveBoost });
    }
  }
  matchedBooks.sort((a, b) => b.score - a.score);

  const matchedLessons = [];
  for (const l of (lessonIndex || [])) {
    const hay = normalizeVi(`${l.bookTitle} ${l.shortTitle} ${l.fullTitle} ${l.statusBody}`);
    if (matchesAllTokens(hay)) {
      const titleHit = normalizeVi(`${l.shortTitle} ${l.fullTitle}`).includes(q) ? 2 : 0;
      matchedLessons.push({ item: l, score: titleHit });
    }
  }
  matchedLessons.sort((a, b) => b.score - a.score);

  return {
    books: matchedBooks.slice(0, limits.books).map((x) => x.item),
    lessons: matchedLessons.slice(0, limits.lessons).map((x) => x.item)
  };
}

/**
 * Safely persist last-read book & lesson page to a Storage-like object (e.g. localStorage).
 */
export function saveLastRead(storage, entry) {
  if (!storage || !entry || !entry.bookId) return false;
  const payload = {
    bookId: String(entry.bookId),
    bookTitle: String(entry.bookTitle || ''),
    pageIdx: Number.isInteger(entry.pageIdx) && entry.pageIdx >= 0 ? entry.pageIdx : 0,
    lessonTitle: String(entry.lessonTitle || ''),
    updatedAt: Number(entry.updatedAt || Date.now())
  };
  try {
    storage.setItem(LAST_READ_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch (_) {
    return false;
  }
}

/**
 * Safely load & validate last-read entry from a Storage-like object.
 * Ensures the saved bookId is still live in the catalog.
 */
export function loadLastRead(storage, books = null) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(LAST_READ_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.bookId !== 'string' || !parsed.bookId) return null;
    if (Array.isArray(books)) {
      const found = books.find((b) => b.id === parsed.bookId && b.live);
      if (!found) return null;
    }
    return {
      bookId: parsed.bookId,
      bookTitle: typeof parsed.bookTitle === 'string' ? parsed.bookTitle : '',
      pageIdx: Number.isInteger(parsed.pageIdx) && parsed.pageIdx >= 0 ? parsed.pageIdx : 0,
      lessonTitle: typeof parsed.lessonTitle === 'string' ? parsed.lessonTitle : '',
      updatedAt: Number(parsed.updatedAt || 0)
    };
  } catch (_) {
    return null;
  }
}

export const STREAK_STORAGE_KEY = 'nhp_sb3d_streak_v1';
export const BOOK_VOTES_STORAGE_KEY = 'nhp_sb3d_book_votes_v1';

export const BASE_UPCOMING_VOTES = {
  'toan-4': 142,
  'tieng-viet': 118,
  'scratch': 164,
  'cong-nghe': 89,
  'am-nhac': 76,
  'tnxh': 95,
  'my-thuat': 84,
  'hdtn': 62,
  'gdtc': 58,
  'am-nhac-2': 71,
  'my-thuat-2': 79,
  'toan-5': 129,
  'cong-nghe-5': 83
};

/**
 * Pure analytical calculation of shelf track horizontal shift (px) so the active
 * book cover is centered smoothly without measuring mid-transition DOM widths.
 */
export function computeShelfTransform({
  activeIndex,
  wrapWidth,
  spineWidth,
  activeWidth,
  gap,
  activeMargin,
  padLeft
}) {
  const safeIndex = Math.max(0, Number(activeIndex) || 0);
  const leftSpinesWidth = safeIndex * (spineWidth + gap);
  const activeCenter = padLeft + leftSpinesWidth + activeMargin + activeWidth / 2;
  return Math.round(wrapWidth / 2 - activeCenter);
}

/**
 * Compute per-book quest completion progress for spine & grid progress bars.
 */
export function computeBookProgress(bookId, quests = [], completedQuestIds = []) {
  if (!bookId || !Array.isArray(quests)) return { done: 0, total: 0, pct: 0 };
  const bookQuests = quests.filter((q) => q && q.bookId === bookId);
  const total = bookQuests.length;
  if (total === 0) return { done: 0, total: 0, pct: 0 };
  const doneSet = new Set(Array.isArray(completedQuestIds) ? completedQuestIds : []);
  let done = 0;
  for (const q of bookQuests) {
    if (doneSet.has(q.id)) done++;
  }
  return {
    done,
    total,
    pct: Math.round((done / total) * 100)
  };
}

/**
 * Format a Date object into local YYYY-MM-DD calendar date key.
 */
export function getLocalIsoDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Pure day-difference between two YYYY-MM-DD strings (in UTC midnight days).
 */
function diffCalendarDays(prevIso, nextIso) {
  if (!prevIso || !nextIso) return NaN;
  const a = Date.parse(`${prevIso}T00:00:00Z`);
  const b = Date.parse(`${nextIso}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return NaN;
  return Math.round((b - a) / 86400000);
}

/**
 * Pure streak transition:
 * - Same day -> unchanged
 * - Next consecutive day -> count + 1
 * - Gap >= 2 days or invalid -> reset to 1
 */
export function computeNextStreak(prevState, todayIso) {
  const safeToday = typeof todayIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(todayIso)
    ? todayIso
    : getLocalIsoDate();
  if (!prevState || typeof prevState.lastDate !== 'string') {
    return { count: 1, lastDate: safeToday };
  }
  const prevCount = Math.max(1, Math.floor(Number(prevState.count) || 1));
  const delta = diffCalendarDays(prevState.lastDate, safeToday);
  if (delta === 0) {
    return { count: prevCount, lastDate: safeToday };
  }
  if (delta === 1) {
    return { count: prevCount + 1, lastDate: safeToday };
  }
  if (delta < 0) {
    // Clock moved backwards slightly; keep existing streak safely
    return { count: prevCount, lastDate: prevState.lastDate };
  }
  return { count: 1, lastDate: safeToday };
}

/**
 * Load, update for today, and persist the daily study streak.
 */
export function syncStudyStreak(storage, todayIso = getLocalIsoDate()) {
  let prev = null;
  if (storage) {
    try {
      const raw = storage.getItem(STREAK_STORAGE_KEY);
      if (raw) prev = JSON.parse(raw);
    } catch (_) {
      prev = null;
    }
  }
  const next = computeNextStreak(prev, todayIso);
  if (storage) {
    try {
      storage.setItem(STREAK_STORAGE_KEY, JSON.stringify(next));
    } catch (_) {}
  }
  return next;
}

/**
 * Load the set of upcoming bookIds that the user voted for.
 */
export function loadUserVotedBookIds(storage) {
  if (!storage) return [];
  try {
    const raw = storage.getItem(BOOK_VOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch (_) {
    return [];
  }
}

/**
 * Compute total vote count & voted status for an upcoming book.
 */
export function getBookVoteStatus(bookId, userVotedIds = []) {
  const base = BASE_UPCOMING_VOTES[bookId] || 48;
  const voted = Array.isArray(userVotedIds) && userVotedIds.includes(bookId);
  return {
    voted,
    count: base + (voted ? 1 : 0)
  };
}

/**
 * Toggle user's vote for an upcoming book and persist to storage.
 */
export function toggleBookVote(storage, bookId) {
  const current = loadUserVotedBookIds(storage);
  const exists = current.includes(bookId);
  const nextIds = exists ? current.filter((id) => id !== bookId) : [...current, bookId];
  if (storage) {
    try {
      storage.setItem(BOOK_VOTES_STORAGE_KEY, JSON.stringify(nextIds));
    } catch (_) {}
  }
  const status = getBookVoteStatus(bookId, nextIds);
  return {
    ...status,
    userVotedIds: nextIds
  };
}

/**
 * Find the next locked 3D desk gift reward based on current stars.
 */
export function getNextRewardHint(stars = 0, deskRewards = []) {
  const n = Math.max(0, Number(stars) || 0);
  const locked = (deskRewards || [])
    .filter((r) => r && Number(r.starsRequired) > n)
    .sort((a, b) => a.starsRequired - b.starsRequired);
  return locked[0] || null;
}

