"use client";

interface ProposalImagesProps {
  images: string[];
  isGeneratingImages: boolean;
  imageError: string;
  proposalContent?: string;
}

function extractMetrics(text: string): { label: string; value: string }[] {
  const metrics: { label: string; value: string }[] = [];
  // "약 XX%" 또는 "XX% 증가/감소/개선/향상" 패턴
  const pctPattern = /(?:약\s*)?(\d+(?:\.\d+)?)\s*(?:~\s*\d+(?:\.\d+)?)?\s*%\s*(?:이상\s*)?(?:감소|증가|개선|향상|절감|단축|성장|확대)/g;
  let match;
  const seen = new Set<string>();
  while ((match = pctPattern.exec(text)) !== null) {
    const surrounding = text.substring(Math.max(0, match.index - 30), match.index);
    const labelMatch = surrounding.match(/(?:\*\*)?([가-힣\s]{2,15})(?:\*\*)?[:\s]*$/);
    const label = labelMatch ? labelMatch[1].trim() : "";
    const fullMatch = match[0].trim();
    if (!seen.has(fullMatch) && label) {
      seen.add(fullMatch);
      metrics.push({ label, value: fullMatch });
    }
  }
  return metrics.slice(0, 4);
}

function extractSections(text: string): string[] {
  const headings: string[] = [];
  const lines = text.split("\n");
  for (const line of lines) {
    const m = line.match(/^##\s+(?:\d+\.\s*)?(.+)/);
    if (m) headings.push(m[1].trim());
  }
  return headings.slice(0, 5);
}

export default function ProposalImages({ images, isGeneratingImages, imageError, proposalContent = "" }: ProposalImagesProps) {
  const hasVisuals = isGeneratingImages || images.length > 0 || imageError;
  const metrics = proposalContent ? extractMetrics(proposalContent) : [];
  const sections = proposalContent ? extractSections(proposalContent) : [];

  if (!hasVisuals && metrics.length === 0 && sections.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* 인포그래픽 이미지 */}
      {hasVisuals && (
        <div className="glass rounded-2xl overflow-hidden animate-fade-in-up">
          <div className="px-6 py-4 border-b border-white/20">
            <h3 className="text-[14px] font-semibold flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center" aria-hidden="true">
                <svg className="w-3 h-3 text-[var(--accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </span>
              시각 자료
            </h3>
          </div>

          <div className="px-6 py-5">
            {isGeneratingImages ? (
              <div className="flex flex-col items-center justify-center py-10 gap-3" role="status" aria-label="인포그래픽 생성 중">
                <div className="flex gap-2">
                  <span className="w-2 h-2 bg-[var(--accent)] rounded-full animate-pulse-dot" />
                  <span className="w-2 h-2 bg-[var(--accent)] rounded-full animate-pulse-dot" style={{ animationDelay: "0.2s" }} />
                  <span className="w-2 h-2 bg-[var(--accent)] rounded-full animate-pulse-dot" style={{ animationDelay: "0.4s" }} />
                </div>
                <p className="text-sm text-[var(--foreground-muted)]">인포그래픽을 생성하고 있습니다...</p>
              </div>
            ) : imageError ? (
              <div className="flex items-center gap-2 py-4 px-4 rounded-xl bg-[var(--accent-soft)]">
                <svg className="w-4 h-4 text-[var(--accent)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <p className="text-sm text-[var(--foreground-muted)]">{imageError}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {images.map((src, i) => (
                  <div key={i} className="rounded-xl overflow-hidden border border-white/20">
                    <img
                      src={src}
                      alt={`제안서 인포그래픽 ${i + 1}`}
                      className="w-full h-auto"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 핵심 지표 카드 (제안서에서 추출) */}
      {metrics.length > 0 && (
        <div className="glass rounded-2xl overflow-hidden animate-fade-in-up">
          <div className="px-6 py-4 border-b border-white/20">
            <h3 className="text-[14px] font-semibold flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center" aria-hidden="true">
                <svg className="w-3 h-3 text-[var(--accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </span>
              핵심 기대효과
            </h3>
          </div>
          <div className="px-6 py-5 grid grid-cols-2 gap-3">
            {metrics.map((m, i) => (
              <div key={i} className="rounded-xl bg-[var(--accent-soft)] p-4 text-center">
                <p className="text-xl font-bold text-[var(--accent)]">{m.value}</p>
                <p className="text-[12px] text-[var(--foreground-muted)] mt-1">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 제안서 구성 목차 */}
      {sections.length > 0 && (
        <div className="glass rounded-2xl overflow-hidden animate-fade-in-up">
          <div className="px-6 py-4 border-b border-white/20">
            <h3 className="text-[14px] font-semibold flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[var(--accent-soft)] flex items-center justify-center" aria-hidden="true">
                <svg className="w-3 h-3 text-[var(--accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </span>
              제안서 구성
            </h3>
          </div>
          <div className="px-6 py-4">
            <ol className="space-y-2">
              {sections.map((s, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[var(--accent)] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-sm text-[var(--foreground-muted)]">{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
