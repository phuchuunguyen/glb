/**
 * Pure Tutor Quest & Star Rewards Store (persisted in localStorage).
 * Tracks student quest completion across Tin học 3, Tin học 4, and Tin học 5,
 * computes star progress, and unlocks 3D decorative desk collectibles.
 */

export const STORAGE_KEY = 'nhp_sb3d_rewards_v1';

export const QUESTS = [
  {
    id: 'tin4-b1',
    bookId: 'tin-hoc-4',
    pageIdx: 1,
    title: 'Khám phá PC 3D (Tin 4 · Bài 1)',
    hint: 'Mở nắp thân máy PC 3D hoặc trả lời đúng câu hỏi Phần cứng & Phần mềm.',
    tutorChar: 'behoang',
    stars: 1
  },
  {
    id: 'tin4-b2',
    bookId: 'tin-hoc-4',
    pageIdx: 2,
    title: 'Thí nghiệm Ống kính (Tin 4 · Bài 2)',
    hint: 'Thử tháo lắp ống kính và bấm nút chụp ảnh trên máy ảnh 3D!',
    tutorChar: 'doraemon',
    stars: 1
  },
  {
    id: 'tin4-b8',
    bookId: 'tin-hoc-4',
    pageIdx: 3,
    title: 'Định dạng trang chiếu (Tin 4 · Bài 8)',
    hint: 'Thử bấm B, I, U hoặc đổi màu chữ rồi xem trang chiếu 3D cập nhật!',
    tutorChar: 'behoang',
    stars: 1
  },
  {
    id: 'tin4-b9',
    bookId: 'tin-hoc-4',
    pageIdx: 4,
    title: 'Rạp Hiệu ứng 3D (Tin 4 · Bài 9)',
    hint: 'Thử chiếu hiệu ứng chuyển trang hoặc hoàn thành câu hỏi Bài 9!',
    tutorChar: 'doraemon',
    stars: 1
  },
  {
    id: 'tin4-b14',
    bookId: 'tin-hoc-4',
    pageIdx: 5,
    title: 'Lập trình Scratch & Bắt Sao (Tin 4 · Bài 14)',
    hint: 'Chạy chương trình Scratch 3D hoặc ghi điểm trong Game Bắt Sao!',
    tutorChar: 'doraemon',
    stars: 1
  },
  {
    id: 'tin3-b1',
    bookId: 'tin-hoc-3',
    pageIdx: 1,
    title: 'Thông tin & Quyết định (Tin 3 · Bài 1)',
    hint: 'Bấm đèn giao thông 3D và chọn quyết định an toàn đúng nhất!',
    tutorChar: 'behoang',
    stars: 1
  },
  {
    id: 'tin3-b7',
    bookId: 'tin-hoc-3',
    pageIdx: 2,
    title: 'Gõ bàn phím 10 ngón (Tin 3 · Bài 7)',
    hint: 'Gõ đúng 5 phím trên bàn phím cơ 3D hàng phím cơ sở!',
    tutorChar: 'doraemon',
    stars: 1
  },
  {
    id: 'tin5-b1',
    bookId: 'tin-hoc-5',
    pageIdx: 1,
    title: 'Khám phá Máy tính & Internet (Tin 5)',
    hint: 'Đưa Rô-bốt về đích ở Bài 1 hoặc gửi gói tin tìm kiếm Internet ở Bài 8!',
    tutorChar: 'behoang',
    stars: 1
  }
];

export const DESK_REWARDS = [
  {
    id: 'rocket',
    name: 'Tên lửa Vũ trụ Mini',
    icon: '🚀',
    starsRequired: 1,
    desc: 'Mô hình tên lửa 3D bay lơ lửng phát sáng bên góc trái bàn học.'
  },
  {
    id: 'star-trophy',
    name: 'Cúp Ngôi Sao Vàng',
    icon: '🏆',
    starsRequired: 2,
    desc: 'Cúp ngôi sao vàng rực rỡ đặt trang trọng trên góc bàn học.'
  },
  {
    id: 'bonsai',
    name: 'Chậu Bonsai May Mắn',
    icon: '🪴',
    starsRequired: 3,
    desc: 'Cây bonsai xanh mát uốn lượn nghệ thuật trên mặt bàn gỗ.'
  },
  {
    id: 'neon-fish',
    name: 'Cá Thiên Đường Phát Sáng',
    icon: '🐠',
    starsRequired: 4,
    desc: 'Chú cá nhiệt đới phát sáng rực rỡ bơi lượn trong bể thủy sinh 3D.'
  }
];

export function createInitialState() {
  return {
    completedQuests: [],
    equippedProps: ['rocket', 'star-trophy', 'bonsai', 'neon-fish']
  };
}

export function computeStars(state) {
  const completed = new Set(state.completedQuests || []);
  let total = 0;
  for (const q of QUESTS) {
    if (completed.has(q.id)) total += q.stars;
  }
  return total;
}

export function getMaxStars() {
  return QUESTS.reduce((sum, q) => sum + q.stars, 0);
}

export function getUnlockedPropIds(state) {
  const stars = computeStars(state);
  return DESK_REWARDS.filter((r) => stars >= r.starsRequired).map((r) => r.id);
}

export function getActiveDeskPropIds(state) {
  const unlocked = new Set(getUnlockedPropIds(state));
  const equipped = new Set(state.equippedProps || []);
  return DESK_REWARDS.filter((r) => unlocked.has(r.id) && equipped.has(r.id)).map((r) => r.id);
}

export function awardQuestInState(state, questId) {
  const quest = QUESTS.find((q) => q.id === questId);
  if (!quest) {
    return { nextState: state, newlyAwarded: false, newlyUnlocked: [], quest: null };
  }
  const already = (state.completedQuests || []).includes(questId);
  if (already) {
    return { nextState: state, newlyAwarded: false, newlyUnlocked: [], quest };
  }

  const prevUnlocked = new Set(getUnlockedPropIds(state));
  const nextState = {
    completedQuests: [...(state.completedQuests || []), questId],
    equippedProps: Array.isArray(state.equippedProps) ? [...state.equippedProps] : ['rocket', 'star-trophy', 'bonsai', 'neon-fish']
  };
  const nextUnlocked = getUnlockedPropIds(nextState);
  const newlyUnlocked = DESK_REWARDS.filter((r) => nextUnlocked.includes(r.id) && !prevUnlocked.has(r.id));
  for (const item of newlyUnlocked) {
    if (!nextState.equippedProps.includes(item.id)) {
      nextState.equippedProps.push(item.id);
    }
  }
  return { nextState, newlyAwarded: true, newlyUnlocked, quest };
}

export function togglePropInState(state, propId) {
  const unlocked = getUnlockedPropIds(state);
  if (!unlocked.includes(propId)) return state;
  const current = new Set(state.equippedProps || []);
  if (current.has(propId)) current.delete(propId);
  else current.add(propId);
  return {
    ...state,
    equippedProps: [...current]
  };
}

export function getTutorHintForContext(bookId, pageIdx, state) {
  const completed = new Set((state && state.completedQuests) || []);
  const matching = QUESTS.find((q) => q.bookId === bookId && q.pageIdx === pageIdx);
  if (matching) {
    if (completed.has(matching.id)) {
      return {
        char: matching.tutorChar,
        done: true,
        questId: matching.id,
        speaker: matching.tutorChar === 'doraemon' ? 'Doraemon' : 'Bé Hoàng',
        text: `Xuất sắc! Em đã hoàn thành nhiệm vụ "${matching.title}" (+${matching.stars} ⭐). Hãy khám phá thêm bài khác hoặc mở Bảng Phần Thưởng nhé!`
      };
    }
    return {
      char: matching.tutorChar,
      done: false,
      questId: matching.id,
      speaker: matching.tutorChar === 'doraemon' ? 'Doraemon' : 'Bé Hoàng',
      text: `Nhiệm vụ nhận ⭐: ${matching.hint}`
    };
  }
  const nextPending = QUESTS.find((q) => q.bookId === bookId && !completed.has(q.id)) || QUESTS.find((q) => !completed.has(q.id));
  if (nextPending) {
    return {
      char: 'behoang',
      done: false,
      questId: nextPending.id,
      speaker: 'Bé Hoàng',
      text: `Chào bạn! Mở một bài học để săn ngôi sao ⭐ — gợi ý: ${nextPending.title}!`
    };
  }
  return {
    char: 'doraemon',
    done: true,
    questId: null,
    speaker: 'Doraemon',
    text: 'Tuyệt vời! Em đã chinh phục tất cả ngôi sao SuperBook 3D và mở khóa trọn bộ quà bàn học!'
  };
}

export class RewardsStore {
  constructor(storage = (typeof window !== 'undefined' ? window.localStorage : null)) {
    this.storage = storage;
    this.listeners = [];
    this.state = this._load();
  }

  _load() {
    if (!this.storage) return createInitialState();
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      return {
        completedQuests: Array.isArray(parsed.completedQuests) ? parsed.completedQuests : [],
        equippedProps: Array.isArray(parsed.equippedProps) ? parsed.equippedProps : ['rocket', 'star-trophy', 'bonsai', 'neon-fish']
      };
    } catch (_) {
      return createInitialState();
    }
  }

  _save() {
    if (!this.storage) return;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (_) {}
  }

  subscribe(fn) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  _emit(event) {
    for (const fn of this.listeners) fn(this.state, event);
  }

  getStars() {
    return computeStars(this.state);
  }

  getActiveProps() {
    return getActiveDeskPropIds(this.state);
  }

  award(questId) {
    const res = awardQuestInState(this.state, questId);
    if (res.newlyAwarded) {
      this.state = res.nextState;
      this._save();
      this._emit({ type: 'award', ...res });
    }
    return res;
  }

  toggleProp(propId) {
    const next = togglePropInState(this.state, propId);
    if (next !== this.state) {
      this.state = next;
      this._save();
      this._emit({ type: 'toggle', propId });
    }
    return this.state;
  }

  reset() {
    this.state = createInitialState();
    this._save();
    this._emit({ type: 'reset' });
  }
}
