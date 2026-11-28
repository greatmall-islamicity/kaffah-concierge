import React, { useRef, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Loader2, Send } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { MastodonPostCard } from './components/MastodonPostCard';
import { MastodonInspectorRail } from './components/MastodonInspectorRail';
import { PrinciplesSection } from './components/PrinciplesSection';
import { MASTODON_MAX_CHARS, SCENARIO_PROMPTS } from './data/kaffahKnowledge';
import {
  ActiveView,
  ConciergeHistoryItem,
  ConciergeMode,
  ConciergeResponseData,
  ConversationTurn,
  LanguageChoice,
  ScenarioPrompt,
} from './types/concierge';

function formatClockTime(date: Date): string {
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('konsultasi');
  const [mode, setMode] = useState<ConciergeMode>('single');
  const [language, setLanguage] = useState<LanguageChoice>('auto');
  const [replyHandle, setReplyHandle] = useState('');
  const [inputText, setInputText] = useState('');
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [selectedPostText, setSelectedPostText] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    if (view === 'tinjau-draf') {
      setMode('refine');
    } else if (view === 'konsultasi' && mode === 'refine') {
      setMode('single');
    }
  };

  const handleResetConversation = () => {
    setTurns([]);
    setSelectedPostText(null);
    setInputText('');
    setReplyHandle('');
    setActiveView('konsultasi');
    setMode('single');
    setTimeout(() => composerRef.current?.focus(), 60);
  };

  const submitQuery = async (
    promptText: string,
    overrideMode?: ConciergeMode,
    overrideHandle?: string
  ) => {
    const trimmed = promptText.trim();
    if (!trimmed || isSubmitting) return;

    const effectiveMode = overrideMode ?? mode;
    const effectiveHandle = (overrideHandle ?? replyHandle).trim();
    const turnId = `turn-${Date.now()}`;
    const timestamp = formatClockTime(new Date());

    const history: ConciergeHistoryItem[] = turns
      .filter((t) => t.response && t.response.posts.length > 0)
      .flatMap((t) => [
        { role: 'user' as const, text: t.userPrompt },
        { role: 'assistant' as const, text: t.response!.posts.join('\n') },
      ])
      .slice(-6);

    const pendingTurn: ConversationTurn = {
      id: turnId,
      timestamp,
      mode: effectiveMode,
      replyHandle: effectiveHandle || undefined,
      userPrompt: trimmed,
      isLoading: true,
    };

    setTurns((prev) => [...prev, pendingTurn]);
    setInputText('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/concierge/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          mode: effectiveMode,
          replyHandle: effectiveHandle,
          language,
          history,
        }),
      });

      const data = (await res.json()) as ConciergeResponseData & { error?: string };

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Terjadi kendala saat menghubungi Kaffah AI Concierge.');
      }

      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                isLoading: false,
                response: data,
              }
            : t
        )
      );

      if (data.posts.length > 0) {
        setSelectedPostText(data.posts[0]);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal terhubung ke layanan concierge.';
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                isLoading: false,
                error: message,
              }
            : t
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuery(inputText);
  };

  const handleSelectScenario = (scenario: ScenarioPrompt) => {
    setActiveView('konsultasi');
    setMode(scenario.mode);
    setReplyHandle(scenario.handle);
    setInputText(scenario.prompt);
    setTimeout(() => composerRef.current?.focus(), 40);
  };

  const handleUseClarification = (question: string) => {
    setInputText(`Terkait pertanyaan klarifikasi "${question}": `);
    composerRef.current?.focus();
  };

  const latestCompletedTurn = [...turns]
    .reverse()
    .find((t) => t.response && t.response.posts.length > 0);

  const trimmedInput = inputText.trim();
  const charCount = inputText.length;
  const wordCount = trimmedInput ? trimmedInput.split(/\s+/).length : 0;
  const wordBudgetMax = mode === 'thread' ? 160 : 75;
  const wordRatio = Math.min(100, Math.round((wordCount / wordBudgetMax) * 100));

  const concisenessState =
    wordCount === 0
      ? { label: 'Siap diisi', barClass: 'bg-[#CFCAC0]', textClass: 'text-[#5E645F]' }
      : wordCount <= (mode === 'thread' ? 120 : 55)
      ? { label: 'Padat & ringkas', barClass: 'bg-[#14532D]', textClass: 'text-[#14532D]' }
      : wordCount <= wordBudgetMax
      ? { label: 'Mendekati batas padat', barClass: 'bg-[#854D0E]', textClass: 'text-[#854D0E]' }
      : { label: 'Cukup panjang', barClass: 'bg-[#991B1B]', textClass: 'text-[#991B1B]' };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#1A1D1B]">
      <TopBar
        activeView={activeView}
        onNavigate={handleNavigate}
        onResetConversation={handleResetConversation}
      />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-8 py-8">
        {activeView === 'prinsip' || activeView === 'panduan' ? (
          <PrinciplesSection
            mode={activeView}
            onStartConsultation={() => handleNavigate('konsultasi')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Primary Workspace Column */}
            <div className="lg:col-span-8 space-y-6">
              {/* Concise Studio Header */}
              <section className="pb-6 border-b border-[#E5E2DA] space-y-3">
                <p className="text-xs uppercase tracking-widest text-[#5E645F] font-medium">
                  Asisten Komunitas Fediverse · Islamicity Kaffah
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1D1B] leading-snug">
                  {mode === 'refine'
                    ? 'Sempurnakan Draf Postingan Mastodon Anda'
                    : 'Susun Balasan Komunitas yang Santun & Ringkas'}
                </h1>
                <p className="text-sm leading-relaxed text-[#5E645F] max-w-2xl">
                  {mode === 'refine'
                    ? 'Tempelkan draf balasan atau pengumuman Anda di bawah. Concierge akan meninjau akhlak komunikasi, kejelasan pesan, dan memadatkannya agar nyaman dibaca di bawah 480 karakter.'
                    : 'Ajukan pertanyaan warga, topik muamalah, atau situasi diskusi di Mastodon. Jawaban disusun ringkas di bawah 480 karakter dengan hikmah komunikasi dan rujukan ahli bila menyentuh fikih spesifik.'}
                </p>
              </section>

              {/* Composer Panel */}
              <section
                aria-label="Penyusun pesan concierge"
                className="bg-white border border-[#E5E2DA] rounded-xl p-5 sm:p-6 space-y-4"
              >
                {/* Segmented Mode & Language Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="group"
                    aria-label="Format keluaran Mastodon"
                    className="inline-flex items-center p-1 bg-[#F7F6F2] border border-[#E5E2DA] rounded-lg"
                  >
                    <button
                      type="button"
                      onClick={() => setMode('single')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        mode === 'single'
                          ? 'bg-white text-[#1A1D1B] shadow-xs border border-[#E5E2DA]'
                          : 'text-[#5E645F] hover:text-[#1A1D1B]'
                      }`}
                    >
                      Balasan Tunggal (≤480)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('thread')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        mode === 'thread'
                          ? 'bg-white text-[#1A1D1B] shadow-xs border border-[#E5E2DA]'
                          : 'text-[#5E645F] hover:text-[#1A1D1B]'
                      }`}
                    >
                      Utas Ringkas
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('refine')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                        mode === 'refine'
                          ? 'bg-white text-[#1A1D1B] shadow-xs border border-[#E5E2DA]'
                          : 'text-[#5E645F] hover:text-[#1A1D1B]'
                      }`}
                    >
                      Tinjau Draf Saya
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <label htmlFor="language-select" className="text-[#5E645F] whitespace-nowrap">
                      Bahasa:
                    </label>
                    <select
                      id="language-select"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as LanguageChoice)}
                      className="bg-[#F7F6F2] border border-[#E5E2DA] rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#1A1D1B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
                    >
                      <option value="auto">Otomatis</option>
                      <option value="id">Bahasa Indonesia</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                    <label
                      htmlFor="reply-handle"
                      className="text-xs font-medium text-[#5E645F] whitespace-nowrap shrink-0"
                    >
                      Membalas akun (opsional):
                    </label>
                    <input
                      id="reply-handle"
                      type="text"
                      value={replyHandle}
                      onChange={(e) => setReplyHandle(e.target.value)}
                      placeholder="contoh: @anggota@mastodon.social"
                      className="flex-1 bg-[#F7F6F2] border border-[#E5E2DA] rounded-lg px-3 py-1.5 text-xs text-[#1A1D1B] placeholder:text-[#8A8F8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
                    />
                  </div>

                  <div>
                    <label htmlFor="concierge-input" className="sr-only">
                      Pertanyaan atau draf Mastodon
                    </label>
                    <textarea
                      ref={composerRef}
                      id="concierge-input"
                      rows={4}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={
                        mode === 'refine'
                          ? 'Tempelkan draf tulisan Mastodon Anda di sini untuk diperhalus adabnya dan diringkas di bawah 480 karakter…'
                          : 'Tuliskan pertanyaan komunitas, situasi diskusi, atau isu muamalah yang ingin dijawab…'
                      }
                      className="w-full bg-[#F7F6F2] border border-[#E5E2DA] rounded-lg p-3.5 text-sm leading-relaxed text-[#1A1D1B] placeholder:text-[#8A8F8A] resize-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div
                      aria-live="polite"
                      className="flex flex-col gap-1.5 min-w-[220px]"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E645F] font-mono tabular-nums">
                        <span className="font-medium text-[#1A1D1B]">
                          {wordCount} kata
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {charCount}
                          {mode === 'refine' ? ` / ${MASTODON_MAX_CHARS}` : ''} karakter
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-sans font-medium ${concisenessState.textClass}`}>
                          {concisenessState.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div
                          className="w-36 h-1.5 bg-[#ECEAE3] rounded-full overflow-hidden"
                          role="progressbar"
                          aria-label="Indikator kepadatan jumlah kata"
                          aria-valuenow={wordCount}
                          aria-valuemin={0}
                          aria-valuemax={wordBudgetMax}
                        >
                          <div
                            className={`h-full transition-all duration-150 ${concisenessState.barClass}`}
                            style={{ width: `${wordRatio}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-[#5E645F] font-mono tabular-nums">
                          target ≤ {wordBudgetMax} kata
                          {mode === 'refine' && charCount > MASTODON_MAX_CHARS
                            ? ` · akan diringkas ≤ ${MASTODON_MAX_CHARS} kar`
                            : ''}
                        </span>
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting || !inputText.trim()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#14532D] rounded-lg hover:bg-[#0F3F22] disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D]"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Menyusun Balasan…</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {mode === 'refine' ? 'Sempurnakan Draf' : 'Susun Balasan'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </section>

              {/* Empty state with curated scenarios OR Conversation Thread */}
              {turns.length === 0 ? (
                <section aria-label="Contoh skenario komunitas" className="space-y-4 pt-2">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-display text-lg font-semibold text-[#1A1D1B]">
                      Skenario Uji Cepat Komunitas
                    </h2>
                    <span className="text-xs text-[#5E645F]">
                      Klik untuk mengisi penyusun pesan
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {SCENARIO_PROMPTS.map((scenario) => (
                      <button
                        key={scenario.id}
                        type="button"
                        onClick={() => handleSelectScenario(scenario)}
                        className="text-left bg-white border border-[#E5E2DA] hover:border-[#14532D]/50 rounded-xl p-4 transition-colors duration-150 flex flex-col justify-between gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-[#5E645F]">
                            <span>
                              {scenario.category} · {scenario.mode === 'thread' ? 'Utas' : 'Balasan Tunggal'}
                            </span>
                            <ArrowUpRight
                              className="w-3.5 h-3.5 text-[#5E645F] group-hover:text-[#14532D] transition-colors shrink-0"
                              aria-hidden="true"
                            />
                          </div>
                          <h3 className="font-display text-base font-semibold text-[#1A1D1B]">
                            {scenario.title}
                          </h3>
                          <p className="text-xs leading-relaxed text-[#5E645F] line-clamp-2">
                            {scenario.prompt}
                          </p>
                        </div>
                        <div className="text-xs text-[#5E645F] truncate">
                          Dari {scenario.handle}
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              ) : (
                <section aria-label="Riwayat konsultasi" className="space-y-8 pt-2">
                  {turns.map((turn) => (
                    <div
                      key={turn.id}
                      className="space-y-4 pb-8 border-b border-[#E5E2DA] last:border-b-0"
                    >
                      {/* User Message */}
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-[#5E645F]">
                          <span className="font-semibold text-[#1A1D1B]">
                            {turn.replyHandle || 'Anggota Komunitas'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{turn.timestamp}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {turn.mode === 'thread'
                              ? 'Permintaan Utas'
                              : turn.mode === 'refine'
                              ? 'Tinjau Draf'
                              : 'Pertanyaan Langsung'}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-[#1A1D1B] bg-[#ECEAE3]/60 border border-[#E5E2DA] rounded-xl px-4 py-3">
                          {turn.userPrompt}
                        </p>
                      </div>

                      {/* Assistant Response / Loading / Error */}
                      {turn.isLoading && (
                        <div className="bg-white border border-[#E5E2DA] rounded-xl p-5 flex items-center gap-3 text-sm text-[#5E645F]">
                          <Loader2 className="w-4 h-4 animate-spin text-[#14532D]" aria-hidden="true" />
                          <span>Merumuskan jawaban ringkas berlandaskan Islamicity Kaffah…</span>
                        </div>
                      )}

                      {turn.error && (
                        <div
                          role="alert"
                          className="bg-white border border-[#991B1B]/40 rounded-xl p-4 flex items-start justify-between gap-4"
                        >
                          <div className="flex items-start gap-2.5 text-sm text-[#991B1B]">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{turn.error}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => void submitQuery(turn.userPrompt, turn.mode, turn.replyHandle)}
                            className="text-xs font-medium text-[#1A1D1B] underline whitespace-nowrap shrink-0"
                          >
                            Coba lagi
                          </button>
                        </div>
                      )}

                      {turn.response && (
                        <MastodonPostCard
                          response={turn.response}
                          timestamp={turn.timestamp}
                          replyHandle={turn.replyHandle}
                          onUseClarification={handleUseClarification}
                          onSelectForPreview={(postText) => setSelectedPostText(postText)}
                        />
                      )}
                    </div>
                  ))}
                </section>
              )}
            </div>

            {/* Right Context & Mastodon Inspector Column */}
            <div className="lg:col-span-4">
              <MastodonInspectorRail
                selectedPostText={selectedPostText}
                latestResponse={latestCompletedTurn?.response ?? null}
                onOpenPrinciples={() => handleNavigate('prinsip')}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#E5E2DA] py-6 px-4 sm:px-8 mt-8">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5E645F]">
          <p>
            Kaffah AI Concierge · Jaringan Komunitas Mastodon Berlandaskan Islamicity Kaffah
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('prinsip')}
              className="hover:text-[#1A1D1B] transition-colors"
            >
              Empat Pilar Nilai
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('panduan')}
              className="hover:text-[#1A1D1B] transition-colors"
            >
              Standar Adab &amp; Rujukan Ulama
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
