import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Save,
  StickyNote,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { StudyDirection, VocabWord } from '../types';
import { formatDateVN, shuffleArray } from '../utils/dates';
import { isAnswerCorrect } from '../utils/normalize';
import { speakEnglish } from '../utils/speech';

interface StudySessionProps {
  initialWords: VocabWord[];
  direction: StudyDirection;
  onUpdateNote: (wordId: string, newNote: string) => void;
  onExit: () => void;
}

export function StudySession({
  initialWords,
  direction,
  onUpdateNote,
  onExit,
}: StudySessionProps) {
  const [queue, setQueue] = useState<VocabWord[]>(initialWords);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [checkResult, setCheckResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showAnswer, setShowAnswer] = useState(false);
  const [noteDraft, setNoteDraft] = useState(initialWords[0]?.note ?? '');
  const [noteSaved, setNoteSaved] = useState(false);
  const [correctIds, setCorrectIds] = useState<Set<string>>(new Set());
  const [wrongIds, setWrongIds] = useState<Set<string>>(new Set());
  const [isFinished, setIsFinished] = useState(false);

  const currentWord = queue[currentIndex];

  useEffect(() => {
    if (!currentWord) return;
    setNoteDraft(currentWord.note);
    setNoteSaved(false);
  }, [currentIndex, currentWord]);

  const handleSaveNote = () => {
    if (!currentWord) return;
    const trimmed = noteDraft.trim();
    onUpdateNote(currentWord.id, trimmed);
    setQueue((prev) =>
      prev.map((w) => (w.id === currentWord.id ? { ...w, note: trimmed } : w))
    );
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 1800);
  };

  const handleCheck = (e: FormEvent) => {
    e.preventDefault();
    if (!currentWord || !userInput.trim()) return;

    const expected =
      direction === 'en-to-vi' ? currentWord.vietnamese : currentWord.english;
    const correct = isAnswerCorrect(userInput, expected);

    setCheckResult(correct ? 'correct' : 'wrong');

    // Chỉ ghi nhận kết quả lần kiểm tra đầu tiên cho thống kê buổi học
    if (!correctIds.has(currentWord.id) && !wrongIds.has(currentWord.id)) {
      if (correct) {
        setCorrectIds((prev) => new Set(prev).add(currentWord.id));
      } else {
        setWrongIds((prev) => new Set(prev).add(currentWord.id));
      }
    }
  };

  const handleNext = () => {
    if (!currentWord) return;
    // Tự động lưu ghi chú nếu có thay đổi chưa lưu
    if (noteDraft.trim() !== currentWord.note) {
      handleSaveNote();
    }

    if (currentIndex + 1 >= queue.length) {
      setIsFinished(true);
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setUserInput('');
    setCheckResult('idle');
    setShowAnswer(false);
  };

  const restartWithWords = (nextWords: VocabWord[]) => {
    const shuffled = shuffleArray(nextWords);
    setQueue(shuffled);
    setCurrentIndex(0);
    setUserInput('');
    setCheckResult('idle');
    setShowAnswer(false);
    setCorrectIds(new Set());
    setWrongIds(new Set());
    setIsFinished(false);
    setNoteDraft(shuffled[0]?.note ?? '');
  };

  if (isFinished) {
    const missedWords = queue.filter((w) => wrongIds.has(w.id));
    const total = queue.length;
    const correctCount = correctIds.size;
    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
          <Trophy className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">
          Hoàn thành buổi học!
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Bạn đã hoàn thành {total} từ ({direction === 'en-to-vi' ? 'Anh → Việt' : 'Việt → Anh'}).
        </p>

        <div className="my-6 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-emerald-50 p-4">
            <div className="text-2xl font-bold text-emerald-700">{correctCount}</div>
            <div className="text-xs font-medium text-emerald-600">Trả lời đúng</div>
          </div>
          <div className="rounded-xl bg-rose-50 p-4">
            <div className="text-2xl font-bold text-rose-700">{missedWords.length}</div>
            <div className="text-xs font-medium text-rose-600">Cần ôn lại</div>
          </div>
          <div className="rounded-xl bg-indigo-50 p-4">
            <div className="text-2xl font-bold text-indigo-700">{accuracy}%</div>
            <div className="text-xs font-medium text-indigo-600">Độ chính xác</div>
          </div>
        </div>

        {missedWords.length > 0 && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              Các từ trả lời chưa đúng:
            </h3>
            <ul className="divide-y divide-slate-200/70 text-sm">
              {missedWords.map((w) => (
                <li key={w.id} className="flex flex-wrap justify-between gap-2 py-2">
                  <span className="font-semibold text-slate-900">
                    {w.english}{' '}
                    {w.pronunciation && (
                      <span className="font-normal text-indigo-600">
                        {w.pronunciation}
                      </span>
                    )}
                  </span>
                  <span className="text-slate-600">{w.vietnamese}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          {missedWords.length > 0 && (
            <button
              type="button"
              onClick={() => restartWithWords(missedWords)}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <RotateCcw className="h-4 w-4" />
              Ôn lại {missedWords.length} từ sai
            </button>
          )}
          <button
            type="button"
            onClick={() => restartWithWords(queue)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <RotateCcw className="h-4 w-4" />
            Học lại tất cả
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Chọn ngày khác
          </button>
        </div>
      </section>
    );
  }

  if (!currentWord) return null;

  const progressPercent = Math.round(((currentIndex + 1) / queue.length) * 100);
  const isEnToVi = direction === 'en-to-vi';

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Header tiến độ */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Thoát
        </button>

        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700">
            {isEnToVi ? 'Anh → Việt' : 'Việt → Anh'}
          </span>
          <span className="text-slate-600">
            Câu {currentIndex + 1} / {queue.length}
          </span>
        </div>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Thẻ học từ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
          <span>Ngày thêm: {formatDateVN(currentWord.date)}</span>
          <span>
            Đúng: <strong className="text-emerald-600">{correctIds.size}</strong> • Sai:{' '}
            <strong className="text-rose-600">{wrongIds.size}</strong>
          </span>
        </div>

        {/* Nội dung đề bài */}
        <div className="my-5 rounded-2xl bg-slate-50 px-5 py-7 text-center">
          {isEnToVi ? (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2.5">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  {currentWord.english}
                </h2>
                <button
                  type="button"
                  onClick={() => speakEnglish(currentWord.english)}
                  className="rounded-full bg-indigo-100 p-2 text-indigo-700 transition hover:bg-indigo-200"
                  title="Nghe phát âm"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
              {currentWord.pronunciation && (
                <p className="text-base font-medium text-indigo-600">
                  {currentWord.pronunciation}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Nghĩa Tiếng Việt
              </span>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                {currentWord.vietnamese}
              </h2>
            </div>
          )}
        </div>

        {/* Form nhập câu trả lời */}
        <form onSubmit={handleCheck} className="space-y-3">
          <label className="block text-sm font-medium text-slate-700">
            {isEnToVi ? 'Nhập nghĩa Tiếng Việt:' : 'Nhập từ Tiếng Anh:'}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              autoFocus
              value={userInput}
              onChange={(e) => {
                setUserInput(e.target.value);
                if (checkResult !== 'idle') setCheckResult('idle');
              }}
              placeholder={
                isEnToVi ? 'Gõ nghĩa tiếng Việt...' : 'Gõ từ tiếng Anh...'
              }
              className="flex-1 rounded-xl border border-slate-300 px-4 py-3 text-base outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Kiểm tra
            </button>
          </div>
        </form>

        {/* Kết quả Đúng / Sai (không tự lộ đáp án) */}
        {checkResult !== 'idle' && (
          <div
            className={`mt-4 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold ${
              checkResult === 'correct'
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {checkResult === 'correct' ? (
              <>
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                <span>Chính xác! Bạn đã trả lời đúng.</span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                <span>Chưa đúng rồi. Bạn có thể thử lại hoặc bấm nút bên dưới để xem đáp án.</span>
              </>
            )}
          </div>
        )}

        {/* Nút bấm mới xem được đáp án */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowAnswer((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            {showAnswer ? (
              <>
                <EyeOff className="h-4 w-4" />
                Ẩn đáp án
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" />
                {isEnToVi ? 'Xem nghĩa Tiếng Việt' : 'Xem từ Tiếng Anh'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            {currentIndex + 1 >= queue.length ? 'Xem kết quả' : 'Từ tiếp theo'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Khung hiển thị đáp án khi người dùng bấm nút */}
        {showAnswer && (
          <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
              {isEnToVi ? 'Nghĩa Tiếng Việt' : 'Đáp án Tiếng Anh'}
            </div>
            {isEnToVi ? (
              <p className="mt-1 text-lg font-bold text-slate-900">
                {currentWord.vietnamese}
              </p>
            ) : (
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <span className="text-xl font-bold text-slate-900">
                  {currentWord.english}
                </span>
                {currentWord.pronunciation && (
                  <span className="rounded-md bg-white px-2.5 py-0.5 text-sm font-medium text-indigo-700">
                    {currentWord.pronunciation}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => speakEnglish(currentWord.english)}
                  className="rounded-full bg-white p-1.5 text-indigo-700 shadow-sm hover:bg-indigo-100"
                  title="Nghe phát âm"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Mục ghi chú cho từng từ */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="study-note"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"
            >
              <StickyNote className="h-4 w-4 text-amber-500" />
              Ghi chú cho từ này
            </label>
            <button
              type="button"
              onClick={handleSaveNote}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              <Save className="h-3.5 w-3.5" />
              {noteSaved ? 'Đã lưu ✓' : 'Lưu ghi chú'}
            </button>
          </div>
          <textarea
            id="study-note"
            rows={2}
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            onBlur={() => {
              if (noteDraft.trim() !== currentWord.note) {
                handleSaveNote();
              }
            }}
            placeholder="Thêm ví dụ câu, ngữ cảnh sử dụng hoặc mẹo ghi nhớ cho từ này..."
            className="w-full rounded-xl border border-slate-200 bg-amber-50/30 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-amber-400 focus:bg-white"
          />
        </div>
      </section>
    </div>
  );
}
