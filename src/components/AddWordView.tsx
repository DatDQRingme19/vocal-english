import { FormEvent, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Edit3,
  Plus,
  Search,
  StickyNote,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { VocabWord } from '../types';
import { formatDateVN, getTodayDateString } from '../utils/dates';
import { speakEnglish } from '../utils/speech';

interface AddWordViewProps {
  words: VocabWord[];
  onAddWord: (word: Omit<VocabWord, 'id' | 'createdAt'>) => void;
  onUpdateWord: (word: VocabWord) => void;
  onDeleteWord: (id: string) => void;
}

export function AddWordView({
  words,
  onAddWord,
  onUpdateWord,
  onDeleteWord,
}: AddWordViewProps) {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [english, setEnglish] = useState('');
  const [pronunciation, setPronunciation] = useState('');
  const [vietnamese, setVietnamese] = useState('');
  const [note, setNote] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<VocabWord | null>(null);

  const dateCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of words) {
      map.set(w.date, (map.get(w.date) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [words]);

  const wordsForDate = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return words
      .filter((w) => {
        if (q) {
          return (
            w.english.toLowerCase().includes(q) ||
            w.vietnamese.toLowerCase().includes(q) ||
            w.note.toLowerCase().includes(q)
          );
        }
        return w.date === selectedDate;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [words, selectedDate, searchQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!english.trim() || !vietnamese.trim()) return;

    onAddWord({
      date: selectedDate,
      english: english.trim(),
      pronunciation: pronunciation.trim(),
      vietnamese: vietnamese.trim(),
      note: note.trim(),
    });

    setEnglish('');
    setPronunciation('');
    setVietnamese('');
    setNote('');
  };

  const startEdit = (word: VocabWord) => {
    setEditingId(word.id);
    setEditDraft({ ...word });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft(null);
  };

  const saveEdit = () => {
    if (!editDraft || !editDraft.english.trim() || !editDraft.vietnamese.trim()) return;
    onUpdateWord({
      ...editDraft,
      english: editDraft.english.trim(),
      pronunciation: editDraft.pronunciation.trim(),
      vietnamese: editDraft.vietnamese.trim(),
      note: editDraft.note.trim(),
    });
    setEditingId(null);
    setEditDraft(null);
  };

  return (
    <div className="space-y-6">
      {/* Form thêm từ mới */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Thêm từ vựng theo ngày
            </h2>
            <p className="text-sm text-slate-500">
              Nhập từ Tiếng Anh, cách phát âm và nghĩa Tiếng Việt (có thể nhập nhiều nghĩa cách nhau bằng dấu phẩy).
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <Calendar className="h-4 w-4 text-indigo-600" />
            <label htmlFor="word-date" className="text-xs font-medium text-slate-600">
              Ngày:
            </label>
            <input
              id="word-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-sm font-semibold text-slate-900 outline-none"
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Tiếng Anh <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="VD: accomplish"
                value={english}
                onChange={(e) => setEnglish(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Cách phát âm (IPA)
              </label>
              <input
                type="text"
                placeholder="VD: /əˈkɑːm.plɪʃ/"
                value={pronunciation}
                onChange={(e) => setPronunciation(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Nghĩa Tiếng Việt <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="VD: hoàn thành, đạt được"
                value={vietnamese}
                onChange={(e) => setVietnamese(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Ghi chú (tùy chọn)
              </label>
              <input
                type="text"
                placeholder="VD: Ví dụ câu, mẹo nhớ..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99]"
            >
              <Plus className="h-4 w-4" />
              Lưu từ mới
            </button>
          </div>
        </form>
      </section>

      {/* Các ngày đã có từ */}
      {dateCounts.length > 0 && (
        <section className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Ngày đã thêm:
          </span>
          {dateCounts.slice(0, 12).map(([date, count]) => {
            const active = !searchQuery.trim() && date === selectedDate;
            return (
              <button
                key={date}
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDate(date);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700'
                }`}
              >
                {formatDateVN(date)}{' '}
                <span className={active ? 'text-indigo-200' : 'text-slate-400'}>
                  ({count})
                </span>
              </button>
            );
          })}
        </section>
      )}

      {/* Danh sách từ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900">
            {searchQuery.trim()
              ? `Kết quả tìm kiếm (${wordsForDate.length})`
              : `Danh sách từ ngày ${formatDateVN(selectedDate)} (${wordsForDate.length})`}
          </h3>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm trong tất cả các từ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            />
          </div>
        </div>

        {wordsForDate.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
            {searchQuery.trim()
              ? 'Không tìm thấy từ nào khớp với từ khóa.'
              : 'Chưa có từ nào trong ngày này. Hãy thêm từ đầu tiên ở khung phía trên!'}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {wordsForDate.map((word) => {
              const isEditing = editingId === word.id && editDraft;
              if (isEditing) {
                return (
                  <li key={word.id} className="space-y-3 py-4">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        value={editDraft.english}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, english: e.target.value })
                        }
                        placeholder="Tiếng Anh"
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />
                      <input
                        type="text"
                        value={editDraft.pronunciation}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            pronunciation: e.target.value,
                          })
                        }
                        placeholder="Phát âm"
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />
                      <input
                        type="text"
                        value={editDraft.vietnamese}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, vietnamese: e.target.value })
                        }
                        placeholder="Nghĩa Tiếng Việt"
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="date"
                        value={editDraft.date}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, date: e.target.value })
                        }
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />
                      <input
                        type="text"
                        value={editDraft.note}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, note: e.target.value })
                        }
                        placeholder="Ghi chú"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={saveEdit}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" /> Lưu
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          <X className="h-3.5 w-3.5" /> Hủy
                        </button>
                      </div>
                    </div>
                  </li>
                );
              }

              return (
                <li
                  key={word.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-3.5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-slate-900">
                        {word.english}
                      </span>
                      {word.pronunciation && (
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                          {word.pronunciation}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => speakEnglish(word.english)}
                        className="rounded-full p-1 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                        title="Nghe phát âm"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      {searchQuery.trim() && (
                        <span className="text-xs text-slate-400">
                          • {formatDateVN(word.date)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700">{word.vietnamese}</p>
                    {word.note && (
                      <p className="flex items-center gap-1.5 text-xs text-amber-700">
                        <StickyNote className="h-3.5 w-3.5 shrink-0" />
                        <span>{word.note}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(word)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      title="Chỉnh sửa"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteWord(word.id)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      title="Xóa từ"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
