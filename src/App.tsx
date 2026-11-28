import { useCallback, useEffect, useState } from 'react';
import { AddWordView } from './components/AddWordView';
import { Navbar } from './components/Navbar';
import { StudySession } from './components/StudySession';
import { StudySetup } from './components/StudySetup';
import { SyncModal } from './components/SyncModal';
import {
  deleteWordFromCloud,
  fetchWordsFromCloud,
  generateId,
  getSupabaseConfig,
  loadLocalWords,
  pushAllWordsToCloud,
  saveLocalWords,
  upsertWordToCloud,
} from './services/storage';
import { AppTab, StudyDirection, VocabWord } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('add');
  const [words, setWords] = useState<VocabWord[]>(() => loadLocalWords());
  const [studyQueue, setStudyQueue] = useState<VocabWord[] | null>(null);
  const [studyDirection, setStudyDirection] = useState<StudyDirection>('en-to-vi');
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isCloudConnected, setIsCloudConnected] = useState<boolean>(() =>
    Boolean(getSupabaseConfig())
  );

  const syncWithCloud = useCallback(async () => {
    const config = getSupabaseConfig();
    setIsCloudConnected(Boolean(config));
    if (!config) return;

    setIsSyncing(true);
    setSyncError(null);
    const localWords = loadLocalWords();

    // Đẩy dữ liệu local lên trước (tránh mất từ mới thêm khi offline)
    if (localWords.length > 0) {
      const pushErr = await pushAllWordsToCloud(localWords);
      if (pushErr) {
        setSyncError(`Lỗi đồng bộ lên Supabase: ${pushErr}`);
        setIsSyncing(false);
        return;
      }
    }

    // Sau đó tải danh sách đầy đủ từ cloud về
    const { words: cloudWords, error } = await fetchWordsFromCloud();
    if (error) {
      setSyncError(`Lỗi tải từ Supabase: ${error}`);
    } else if (cloudWords) {
      setWords(cloudWords);
    }
    setIsSyncing(false);
  }, []);

  useEffect(() => {
    void syncWithCloud();
  }, [syncWithCloud]);

  const handleAddWord = (input: Omit<VocabWord, 'id' | 'createdAt'>) => {
    const newWord: VocabWord = {
      ...input,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    const updated = [newWord, ...words];
    setWords(updated);
    saveLocalWords(updated);
    void upsertWordToCloud(newWord);
  };

  const handleUpdateWord = (updatedWord: VocabWord) => {
    const updated = words.map((w) => (w.id === updatedWord.id ? updatedWord : w));
    setWords(updated);
    saveLocalWords(updated);
    void upsertWordToCloud(updatedWord);
  };

  const handleUpdateNote = (wordId: string, newNote: string) => {
    const target = words.find((w) => w.id === wordId);
    if (!target) return;
    handleUpdateWord({ ...target, note: newNote });
  };

  const handleDeleteWord = (id: string) => {
    const updated = words.filter((w) => w.id !== id);
    setWords(updated);
    saveLocalWords(updated);
    void deleteWordFromCloud(id);
  };

  const handleImportWords = (imported: VocabWord[]) => {
    const map = new Map<string, VocabWord>();
    for (const w of words) map.set(w.id, w);
    for (const w of imported) {
      if (w.english && w.vietnamese && w.date) {
        const id = w.id || generateId();
        map.set(id, {
          id,
          date: w.date,
          english: String(w.english),
          vietnamese: String(w.vietnamese),
          pronunciation: String(w.pronunciation ?? ''),
          note: String(w.note ?? ''),
          createdAt: w.createdAt || new Date().toISOString(),
        });
      }
    }
    const merged = Array.from(map.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    setWords(merged);
    saveLocalWords(merged);
    if (getSupabaseConfig()) {
      void pushAllWordsToCloud(merged);
    }
  };

  const handleStartStudy = (
    selectedWords: VocabWord[],
    direction: StudyDirection
  ) => {
    setStudyDirection(direction);
    setStudyQueue(selectedWords);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-14">
      <Navbar
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'add') setStudyQueue(null);
        }}
        totalWords={words.length}
        isCloudConnected={isCloudConnected}
        isSyncing={isSyncing}
        onOpenSyncModal={() => setIsSyncModalOpen(true)}
      />

      <main className="mx-auto max-w-4xl px-4 pt-6">
        {activeTab === 'add' ? (
          <AddWordView
            words={words}
            onAddWord={handleAddWord}
            onUpdateWord={handleUpdateWord}
            onDeleteWord={handleDeleteWord}
          />
        ) : studyQueue ? (
          <StudySession
            initialWords={studyQueue}
            direction={studyDirection}
            onUpdateNote={handleUpdateNote}
            onExit={() => setStudyQueue(null)}
          />
        ) : (
          <StudySetup words={words} onStartStudy={handleStartStudy} />
        )}
      </main>

      <SyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        words={words}
        onImportWords={handleImportWords}
        onSyncNow={syncWithCloud}
        syncError={syncError}
      />
    </div>
  );
}
