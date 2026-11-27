import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Cloud,
  FileText,
  LoaderCircle,
  LockKeyhole,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  WandSparkles,
  Zap,
} from 'lucide-react';
import { runNoteAction, type NoteInferenceResult } from '../lib/tronnote-firebase';
import {
  getInferencePlan,
  type NoteAction,
} from '../lib/tronnote-routing';

interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

const NOTES_KEY = 'OpenTron-tronnotes';
const ACTIONS: { id: NoteAction; label: string; icon: typeof Sparkles }[] = [
  { id: 'summary', label: 'Summarize', icon: Sparkles },
  { id: 'action-items', label: 'Action items', icon: Check },
  { id: 'tags', label: 'Suggest tags', icon: Tag },
  { id: 'deep-synthesis', label: 'Synthesize all notes', icon: WandSparkles },
];

function createNote(): Note {
  return { id: crypto.randomUUID(), title: '', content: '', updatedAt: Date.now() };
}

function loadNotes(): Note[] {
  const raw = localStorage.getItem(NOTES_KEY);
  if (!raw) return [createNote()];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed) || !parsed.every((note) =>
    typeof note?.id === 'string' &&
    typeof note?.title === 'string' &&
    typeof note?.content === 'string' &&
    typeof note?.updatedAt === 'number'
  )) {
    throw new Error('Saved notes have an unexpected format. Clear this browser’s TronNote data to continue.');
  }
  return parsed;
}

function readNotes(): { notes: Note[]; error: string } {
  try {
    return { notes: loadNotes(), error: '' };
  } catch (error) {
    return {
      notes: [createNote()],
      error: error instanceof Error ? error.message : 'Could not load saved notes.',
    };
  }
}

function formatUpdatedAt(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function TronNotePage() {
  const [initialNotes] = useState(readNotes);
  const [loadError, setLoadError] = useState(initialNotes.error);
  const [canPersist, setCanPersist] = useState(!initialNotes.error);
  const [notes, setNotes] = useState<Note[]>(initialNotes.notes);
  const [activeNoteId, setActiveNoteId] = useState(initialNotes.notes[0]?.id ?? '');
  const [action, setAction] = useState<NoteAction>('summary');
  const [inference, setInference] = useState<NoteInferenceResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [deviceProgress, setDeviceProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [copyState, setCopyState] = useState(false);
  const activeNote = notes.find((note) => note.id === activeNoteId) ?? notes[0];
  const plan = useMemo(
    () => getInferencePlan(activeNote?.content ?? '', action),
    [activeNote?.content, action],
  );
  const actualPreference = inference?.source === 'on_device' ? 'on-device' : 'cloud';
  const synthesisNotes = notes.filter((note) => note.content.trim());
  const canGenerate = action === 'deep-synthesis'
    ? synthesisNotes.length > 0
    : Boolean(activeNote?.content.trim());

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'TronNote — Private Notes, Anywhere';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (!canPersist) return;
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
      setLoadError('');
    } catch {
      setCanPersist(false);
      setLoadError('Notes could not be saved in this browser. Check available storage and privacy settings.');
    }
  }, [canPersist, notes]);

  const updateNote = (partial: Partial<Pick<Note, 'title' | 'content'>>) => {
    if (!activeNote) return;
    setNotes((current) => current.map((note) =>
      note.id === activeNote.id ? { ...note, ...partial, updatedAt: Date.now() } : note,
    ));
    setInference(null);
    setError('');
  };

  const addNote = () => {
    const note = createNote();
    setNotes((current) => [note, ...current]);
    setActiveNoteId(note.id);
    setInference(null);
    setError('');
  };

  const deleteNote = (noteId: string) => {
    const remaining = notes.filter((note) => note.id !== noteId);
    if (remaining.length === 0) remaining.push(createNote());
    setNotes(remaining);
    if (activeNoteId === noteId) setActiveNoteId(remaining[0].id);
    setInference(null);
  };

  const generate = async () => {
    if (!canGenerate || busy) return;
    setBusy(true);
    setError('');
    setInference(null);
    setDeviceProgress(null);
    try {
      const result = await runNoteAction(
        action,
        action === 'deep-synthesis' ? `${synthesisNotes.length} saved notes` : activeNote?.title ?? '',
        action === 'deep-synthesis'
          ? synthesisNotes.map((note) => `## ${note.title || 'Untitled note'}\n${note.content}`).join('\n\n---\n\n')
          : activeNote?.content ?? '',
        (progress) => setDeviceProgress(progress),
      );
      setInference(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The AI request failed.');
    } finally {
      setBusy(false);
      setDeviceProgress(null);
    }
  };

  const copyResult = async () => {
    if (!inference) return;
    try {
      await navigator.clipboard.writeText(inference.text);
      setCopyState(true);
      window.setTimeout(() => setCopyState(false), 1600);
    } catch {
      setError('Could not copy the result. Check clipboard permissions.');
    }
  };

  return (
    <main className="flex h-full min-h-0 flex-col bg-[#f7f7f5] text-[#20211f]">
      <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-black/[0.07] bg-white/80 px-5 md:px-8">
        <a href="/tronnote" className="flex items-center gap-3 no-underline text-inherit">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1f4539] text-[#d9f4b4]">
            <FileText size={19} />
          </div>
          <div>
            <div className="text-[15px] font-semibold tracking-[-0.03em]">TronNote</div>
            <div className="text-[10px] tracking-[0.12em] text-[#81847f]">PRIVATE NOTES, ANYWHERE</div>
          </div>
        </a>
        <div className="flex items-center gap-2 rounded-full border border-[#dfe5dc] bg-white px-3 py-1.5 text-xs text-[#647067]">
          <LockKeyhole size={13} className="text-[#4d8065]" />
          <span>Notes stay in this browser</span>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[270px] shrink-0 flex-col border-r border-black/[0.07] bg-[#f1f2ee] md:flex">
          <div className="flex items-center justify-between px-5 pb-3 pt-6">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#83877f]">Your notes</span>
            <button onClick={addNote} aria-label="Create note" className="rounded-lg p-2 text-[#486a56] hover:bg-white">
              <Plus size={17} />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-3 pb-4">
            {notes.map((note) => (
              <button
                key={note.id}
                onClick={() => { setActiveNoteId(note.id); setInference(null); setError(''); }}
                className={`mb-1 w-full rounded-xl px-3 py-3 text-left transition-colors ${
                  note.id === activeNote?.id ? 'bg-white shadow-sm' : 'hover:bg-white/60'
                }`}
              >
                <span className="block truncate text-[13px] font-medium">{note.title || 'Untitled note'}</span>
                <span className="mt-1 block truncate text-[11px] text-[#92958f]">
                  {note.content || 'Start writing...'}
                </span>
              </button>
            ))}
          </nav>
          <div className="border-t border-black/[0.06] px-5 py-4 text-[11px] leading-relaxed text-[#858981]">
            Notes stay local until you ask AI. Synthesis sends all non-empty notes to Firebase AI Logic.
          </div>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[900px] flex-1 flex-col px-5 pb-10 pt-8 md:px-12 md:pt-12">
            <div className="mb-8 flex items-center justify-between gap-4">
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#73917c]">A quieter place to think</p>
                <h1 className="text-2xl font-semibold tracking-[-0.04em] md:text-[32px]">Capture the thought. Keep it yours.</h1>
              </div>
              <button onClick={addNote} className="flex shrink-0 items-center gap-2 rounded-xl border border-[#d9dfd7] bg-white px-3 py-2 text-xs font-medium text-[#526b59] shadow-sm md:hidden">
                <Plus size={15} /> New note
              </button>
            </div>

            <div className="mb-4 flex gap-2 overflow-x-auto md:hidden">
              {notes.map((note) => (
                <button
                  key={note.id}
                  onClick={() => { setActiveNoteId(note.id); setInference(null); setError(''); }}
                  className={`max-w-[190px] shrink-0 truncate rounded-lg border px-3 py-2 text-xs ${
                    note.id === activeNote?.id
                      ? 'border-[#a9c2ad] bg-white text-[#3d674a]'
                      : 'border-[#e5e7e2] bg-white/60 text-[#777d74]'
                  }`}
                >
                  {note.title || 'Untitled note'}
                </button>
              ))}
            </div>

            {loadError && (
              <div role="alert" className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                <AlertCircle size={16} /> {loadError}
              </div>
            )}

            <div className="flex min-h-[420px] flex-1 flex-col rounded-2xl border border-[#e5e7e2] bg-white px-5 py-5 shadow-[0_8px_30px_rgba(27,40,30,0.035)] md:px-8 md:py-7">
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="text-xs text-[#9a9d97]">
                  {activeNote ? `Edited ${formatUpdatedAt(activeNote.updatedAt)}` : 'New note'}
                </span>
                <button
                  onClick={() => activeNote && deleteNote(activeNote.id)}
                  aria-label="Delete note"
                  className="rounded-lg p-2 text-[#a1a39e] hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <input
                value={activeNote?.title ?? ''}
                onChange={(event) => updateNote({ title: event.target.value })}
                placeholder="Untitled note"
                aria-label="Note title"
                className="mb-4 w-full border-0 bg-transparent text-xl font-semibold tracking-[-0.035em] outline-none placeholder:text-[#b7bab4] md:text-2xl"
              />
              <textarea
                value={activeNote?.content ?? ''}
                onChange={(event) => updateNote({ content: event.target.value })}
                placeholder="Jot down a thought, a meeting note, or something you want to remember..."
                aria-label="Note content"
                className="min-h-[270px] w-full flex-1 resize-none border-0 bg-transparent text-[15px] leading-7 text-[#464943] outline-none placeholder:text-[#b7bab4]"
              />
              <div className="mt-3 flex items-center justify-between border-t border-[#f0f1ee] pt-3 text-[11px] text-[#9a9d97]">
                <span>{activeNote?.content.length ?? 0} characters</span>
                <span className="flex items-center gap-1.5"><Check size={12} /> Saved on this device</span>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[#e5e7e2] bg-white p-4 md:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#525750]">Ask AI about this note</span>
                <span className="text-[11px] text-[#898d86]">
                  {plan.preference === 'cloud' ? 'Cloud-preferred' : 'On-device preferred'}
                </span>
              </div>
              <div className="mb-4 flex flex-wrap gap-2">
                {ACTIONS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => { setAction(id); setInference(null); setError(''); }}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs transition-colors ${
                      action === id
                        ? 'border-[#a9c2ad] bg-[#f0f6ef] text-[#3d674a]'
                        : 'border-[#e8eae6] text-[#6e736b] hover:bg-[#f7f8f6]'
                    }`}
                  >
                    <Icon size={13} /> {label}
                  </button>
                ))}
              </div>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2 text-[11px] text-[#858a82]">
                  {plan.preference === 'cloud' ? <Cloud size={14} /> : <Zap size={14} />}
                  <span>{plan.reason}</span>
                </div>
                <button
                  onClick={() => void generate()}
                  disabled={!canGenerate || busy}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#244a3b] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#193d30] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={15} />}
                  {busy ? 'Working...' : 'Generate'}
                  {!busy && <ArrowUpRight size={14} />}
                </button>
              </div>
              {busy && deviceProgress !== null && (
                <p className="mt-3 text-xs text-[#7b8178]">Preparing on-device model: {Math.round(deviceProgress * 100)}%</p>
              )}
              {error && (
                <div role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-800">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" /> {error}
                </div>
              )}
              {inference && (
                <div className="mt-5 rounded-xl border border-[#e5eae2] bg-[#f8faf7] p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#48564a]">
                      {inference.source === 'on_device' ? <Zap size={14} /> : <Cloud size={14} />}
                      {inference.source === 'on_device' ? 'Ran on this device' : 'Ran in the cloud'}
                      {actualPreference !== inference.preferred && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                          Hybrid fallback
                        </span>
                      )}
                    </div>
                    <button onClick={() => void copyResult()} className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] text-[#718074] hover:bg-white">
                      {copyState ? <Check size={13} /> : <FileText size={13} />}
                      {copyState ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-[#414740]">{inference.text}</p>
                  <p className="mt-3 border-t border-[#e9ede7] pt-2 text-[10px] text-[#92978f]">
                    {inference.reason} Routing advisor: {inference.advisor === 'opentron-backend' ? 'OpenTron backend' : 'browser fallback'}.
                  </p>
                </div>
              )}
            </div>

            <p className="mt-4 text-center text-[10px] leading-relaxed text-[#a0a39c]">
              Quick tasks prefer Chrome’s on-device model. Long notes and all-notes synthesis prefer Firebase cloud inference.
              Synthesis includes all non-empty notes; other actions include only the selected note. The badge reports the actual source.
              OpenTron receives only action and note metadata, never note text; if unavailable, browser policy takes over.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
