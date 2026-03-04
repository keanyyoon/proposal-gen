"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

interface ProposalTextProps {
  content: string;
  isLoading: boolean;
}

export default function ProposalText({ content, isLoading }: ProposalTextProps) {
  const [copied, setCopied] = useState(false);

  if (!content && !isLoading) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-strong rounded-2xl overflow-hidden animate-fade-in-up" role="region" aria-label="생성된 제안서">
      {/* 헤더 */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/20">
        <h2 className="text-[15px] font-semibold flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center" aria-hidden="true">
            <svg className="w-3.5 h-3.5 text-[var(--accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </span>
          생성된 제안서
        </h2>
        {content && (
          <button
            onClick={handleCopy}
            className="btn-ghost"
            aria-label={copied ? "클립보드에 복사됨" : "제안서 복사"}
          >
            {copied ? (
              <>
                <svg className="w-3.5 h-3.5 text-[var(--olive-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-[var(--olive-muted)]">복사됨</span>
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                복사
              </>
            )}
          </button>
        )}
      </div>

      {/* 본문 */}
      <div className="px-6 py-5">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-14 gap-4" role="status" aria-label="제안서 생성 중">
            <div className="flex gap-2">
              <span className="w-2.5 h-2.5 bg-[var(--accent)] rounded-full animate-pulse-dot" />
              <span className="w-2.5 h-2.5 bg-[var(--accent)] rounded-full animate-pulse-dot" style={{ animationDelay: "0.2s" }} />
              <span className="w-2.5 h-2.5 bg-[var(--accent)] rounded-full animate-pulse-dot" style={{ animationDelay: "0.4s" }} />
            </div>
            <div className="text-center">
              <p className="text-sm text-[var(--foreground-muted)]">AI가 제안서를 작성하고 있습니다</p>
              <p className="text-[11px] text-[var(--foreground-subtle)] mt-1">잠시만 기다려주세요...</p>
            </div>
          </div>
        ) : (
          <div className="prose max-w-none text-[15px]">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
