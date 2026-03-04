"use client";

import { useState, useRef, useEffect } from "react";

const DEFAULT_PROMPT = `당신은 전문 제안서 작성자입니다. 아래 웹페이지 내용을 분석하여 다음 섹션으로 구성된 제안서를 작성해주세요.

## 제안서 구성
1. **개요** - 핵심 요약 (2-3문장)
2. **현황 분석** - 현재 상황과 핵심 문제점 (간결하게)
3. **제안 내용** - 구체적 개선 방안과 실행 전략
4. **기대 효과** - 정량적/정성적 성과 (핵심만)
5. **실행 계획** - 단계별 타임라인

## 작성 규칙 (반드시 지켜주세요)
- 마크다운 테이블(| 구분 | 내용 |)은 절대 사용하지 마세요
- 불릿 리스트(-)와 볼드(**항목명**: 설명) 형식으로 작성
- 각 섹션은 ## 제목, 하위 항목은 ### 소제목 사용
- 전문적이고 명확한 어조, 한국어로 작성
- **중요: 전체 분량을 3000자 이내로 컴팩트하게 작성하세요**
- 불필요한 수식어나 반복을 줄이고 핵심 내용만 간결하게 서술
- 각 불릿 항목은 1-2줄 이내로 작성
- 모든 섹션을 빠짐없이 완성해주세요`;

interface PromptEditorProps {
  prompt: string;
  onPromptChange: (prompt: string) => void;
}

export default function PromptEditor({ prompt, onPromptChange }: PromptEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);

  const isModified = prompt !== DEFAULT_PROMPT;

  useEffect(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight);
    }
  }, [isOpen, prompt]);

  const handleReset = () => {
    onPromptChange(DEFAULT_PROMPT);
  };

  return (
    <div className="glass rounded-2xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-6 py-4 text-sm font-medium text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
        aria-expanded={isOpen}
        aria-controls="prompt-editor-content"
      >
        <span className="flex items-center gap-2">
          <svg className="w-4 h-4 text-[var(--accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          프롬프트 편집
          {isModified && <span className="badge badge-accent">수정됨</span>}
        </span>
        <svg
          className={`w-4 h-4 transition-transform duration-250 ${isOpen ? "rotate-180" : ""}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div
        id="prompt-editor-content"
        role="region"
        style={{ maxHeight: isOpen ? `${contentHeight + 32}px` : "0px" }}
        className="transition-all duration-300 ease-in-out overflow-hidden"
      >
        <div ref={contentRef} className="px-6 pb-5 space-y-3">
          <div className="divider" />
          <label htmlFor="prompt-textarea" className="sr-only">시스템 프롬프트</label>
          <textarea
            id="prompt-textarea"
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            rows={10}
            className="input-glass text-sm leading-relaxed resize-none font-mono"
          />
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-[var(--foreground-subtle)]">
              AI에게 전달되는 시스템 프롬프트를 수정할 수 있습니다
            </p>
            {isModified && (
              <button onClick={handleReset} className="btn-ghost" aria-label="프롬프트 초기화">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                초기화
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export { DEFAULT_PROMPT };
