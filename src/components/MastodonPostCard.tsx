import React, { useRef, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  Copy,
  CornerDownRight,
  MessageSquarePlus,
  Scale,
} from 'lucide-react';
import { KAFFAH_EMBLEM_SRC, MASTODON_MAX_CHARS } from '../data/kaffahKnowledge';
import { ConciergeResponseData } from '../types/concierge';

interface MastodonPostCardProps {
  response: ConciergeResponseData;
  timestamp: string;
  replyHandle?: string;
  onUseClarification?: (question: string) => void;
  onSelectForPreview?: (postText: string, index: number) => void;
}

export const MastodonPostCard: React.FC<MastodonPostCardProps> = ({
  response,
  timestamp,
  replyHandle,
  onUseClarification,
  onSelectForPreview,
}) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copyFailedIndex, setCopyFailedIndex] = useState<number | null>(null);
  const [activeThreadIndex, setActiveThreadIndex] = useState<number>(0);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const postRefs = useRef<Array<HTMLElement | null>>([]);
  const isThread = response.posts.length > 1;

  const handleCopy = async (text: string, idx: number) => {
    setCopyFailedIndex(null);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopiedIndex(idx);
      setTimeout(() => {
        setCopiedIndex((prev) => (prev === idx ? null : prev));
      }, 2200);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (!copied) {
          throw new Error('execCommand copy failed');
        }
        setCopiedIndex(idx);
        setTimeout(() => {
          setCopiedIndex((prev) => (prev === idx ? null : prev));
        }, 2200);
      } catch {
        setCopyFailedIndex(idx);
        setTimeout(() => {
          setCopyFailedIndex((prev) => (prev === idx ? null : prev));
        }, 3000);
      }
    }
  };

  const handleCopyAll = () => {
    const joined = response.posts.join('\n\n---\n\n');
    void handleCopy(joined, -1);
  };

  const handleSelectPost = (post: string, idx: number, shouldScroll = false) => {
    setActiveThreadIndex(idx);
    onSelectForPreview?.(post, idx);
    if (shouldScroll) {
      postRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const getThreadStageLabel = (idx: number, total: number): string => {
    if (idx === 0) return 'Pembuka utas';
    if (idx === total - 1) return `Penutup utas · Membalas bagian ${idx}`;
    return `Lanjutan · Membalas bagian ${idx}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E645F]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-[#1A1D1B]">Prinsip diterapkan:</span>
          <span>{response.pillarsApplied.join(' · ')}</span>
          <span aria-hidden="true">·</span>
          <span>{response.detectedLanguage}</span>
        </div>
        {isThread && (
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] rounded"
          >
            {copiedIndex === -1 ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Seluruh Utas Tersalin ke Clipboard</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salin Seluruh Utas ke Clipboard</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Interactive Thread Flow Navigator when posts > 1 */}
      {isThread && (
        <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-3.5 bg-[#ECEAE3]/65 border border-[#E5E2DA] rounded-lg">
          <div className="text-xs text-[#5E645F]">
            <span className="font-semibold text-[#1A1D1B]">Alur Utas Mastodon</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{response.posts.length} bagian berurutan</span>
          </div>

          <div
            role="tablist"
            aria-label="Urutan bagian utas"
            className="inline-flex items-center gap-1 p-0.5 bg-[#F7F6F2] border border-[#E5E2DA] rounded-md"
          >
            {response.posts.map((post, idx) => {
              const isSelected = activeThreadIndex === idx;
              const isStepCopied = copiedIndex === idx;
              return (
                <button
                  key={`step-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectPost(post, idx, true)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                    isSelected
                      ? 'bg-white text-[#14532D] border border-[#E5E2DA] shadow-2xs'
                      : 'text-[#5E645F] hover:text-[#1A1D1B]'
                  }`}
                >
                  <span className="font-mono tabular-nums">Bagian {idx + 1}</span>
                  {isStepCopied && (
                    <Check className="w-3 h-3 text-[#14532D]" aria-label="tersalin" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Connected Thread Stack (or Single Post) */}
      <div className={isThread ? 'flex flex-col' : 'space-y-3'}>
        {response.posts.map((post, idx) => {
          const charLen = post.length;
          const withinLimit = charLen <= MASTODON_MAX_CHARS;
          const isCopied = copiedIndex === idx;
          const isFailed = copyFailedIndex === idx;
          const isFirst = idx === 0;
          const isLast = idx === response.posts.length - 1;
          const isSelected = isThread && activeThreadIndex === idx;

          return (
            <div
              key={`${idx}-${post.slice(0, 16)}`}
              className={isThread ? 'flex items-stretch gap-3 sm:gap-4' : ''}
            >
              {/* Continuous Vertical Thread Spine */}
              {isThread && (
                <div
                  className="w-7 sm:w-8 shrink-0 flex flex-col items-center select-none"
                  aria-hidden="true"
                >
                  <div
                    className={`w-px h-5 ${
                      isFirst ? 'bg-transparent' : 'bg-[#C7C2B6]'
                    }`}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => handleSelectPost(post, idx, false)}
                    className={`w-7 h-7 rounded-full border font-mono tabular-nums text-xs font-semibold flex items-center justify-center shrink-0 transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#14532D] text-white border-[#14532D]'
                        : 'bg-white text-[#1A1D1B] border-[#C7C2B6]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                  <div
                    className={`w-px flex-1 min-h-4 ${
                      isLast ? 'bg-transparent' : 'bg-[#C7C2B6]'
                    }`}
                  />
                </div>
              )}

              <div className={`flex-1 min-w-0 ${isThread && !isLast ? 'pb-4' : ''}`}>
                <article
                  ref={(el) => {
                    postRefs.current[idx] = el;
                  }}
                  onClick={() => handleSelectPost(post, idx, false)}
                  className={`bg-white border rounded-xl p-5 transition-colors duration-150 ${
                    isSelected
                      ? 'border-[#14532D]/55'
                      : 'border-[#E5E2DA] hover:border-[#CFCAC0]'
                  }`}
                >
                  {isThread && (
                    <div className="mb-3 pb-2.5 border-b border-[#E5E2DA]/70 flex items-center justify-between gap-3 text-xs text-[#5E645F]">
                      <div className="inline-flex items-center gap-1.5 min-w-0">
                        {!isFirst && (
                          <CornerDownRight
                            className="w-3.5 h-3.5 text-[#14532D] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-medium text-[#1A1D1B] truncate">
                          {getThreadStageLabel(idx, response.posts.length)}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums shrink-0">
                        Urutan {idx + 1}/{response.posts.length}
                      </span>
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      {avatarFailed ? (
                        <div
                          className="w-10 h-10 rounded-lg bg-[#14532D]/10 border border-[#14532D]/20 flex items-center justify-center shrink-0 text-[#14532D]"
                          aria-hidden="true"
                        >
                          <Scale className="w-5 h-5" />
                        </div>
                      ) : (
                        <img
                          src={KAFFAH_EMBLEM_SRC}
                          alt="Emblem Kaffah AI Concierge"
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarFailed(true)}
                          className="w-10 h-10 rounded-lg object-cover border border-[#E5E2DA] shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#1A1D1B] truncate">
                          <span>Kaffah AI Concierge</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#5E645F] truncate">
                          <span>@kaffah@fediverse.id</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{timestamp}</span>
                          {replyHandle && idx === 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Membalas {replyHandle}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`font-mono tabular-nums text-xs shrink-0 ${
                        withinLimit ? 'text-[#5E645F]' : 'text-[#991B1B] font-medium'
                      }`}
                      title="Batas karakter Mastodon"
                    >
                      {charLen} / {MASTODON_MAX_CHARS} karakter
                    </span>
                  </div>

                  <div className="mt-3.5 text-[15px] leading-relaxed text-[#1A1D1B] whitespace-pre-line">
                    {post}
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-[#E5E2DA] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#5E645F]" aria-live="polite">
                      {isCopied
                        ? 'Teks siap ditempel langsung ke kolom balasan Mastodon.'
                        : isFailed
                        ? 'Akses clipboard diblokir browser; silakan salin teks secara manual.'
                        : isThread
                        ? `Bagian ${idx + 1} dari ${response.posts.length} · ${
                            isLast ? 'Akhir utas' : `Lanjut ke bagian ${idx + 2}`
                          }`
                        : 'Siap untuk ditempel ke Mastodon'}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleCopy(post, idx);
                      }}
                      aria-label={
                        isCopied
                          ? 'Balasan tersalin ke clipboard'
                          : 'Salin ke Clipboard untuk Mastodon'
                      }
                      className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                        isCopied
                          ? 'bg-[#14532D] text-white border-[#14532D]'
                          : 'bg-[#F7F6F2] text-[#1A1D1B] border-[#E5E2DA] hover:bg-[#ECEAE3]'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Tersalin ke Clipboard</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#5E645F]" aria-hidden="true" />
                          <span>Salin ke Clipboard</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              </div>
            </div>
          );
        })}
      </div>

      {/* Scholarly Referral & Adab Note (unboxed hairline typography, never color-only) */}
      <div className="pt-2 border-t border-[#E5E2DA] space-y-2 text-xs text-[#5E645F]">
        <p className="leading-relaxed">
          <span className="font-medium text-[#1A1D1B]">Catatan adab:</span> {response.adabNote}
        </p>

        {response.needsScholarlyReferral && (
          <div className="flex items-start gap-2 text-[#78350F]">
            <BookOpenCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <span className="font-semibold">Rujukan Ulama / Pakar:</span> Topik ini menyentuh hukum fikih spesifik atau keputusan krusial. Jawaban di atas adalah prinsip umum dan bukan fatwa mengikat.
            </p>
          </div>
        )}

        {response.clarifyingQuestion && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[#1A1D1B]">
              <span className="font-medium">Klarifikasi singkat:</span> {response.clarifyingQuestion}
            </p>
            {onUseClarification && (
              <button
                type="button"
                onClick={() => onUseClarification(response.clarifyingQuestion!)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Jawab Klarifikasi Ini</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
