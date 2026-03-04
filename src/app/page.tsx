"use client";

import { useState } from "react";
import UrlInput from "@/components/UrlInput";
import PromptEditor, { DEFAULT_PROMPT } from "@/components/PromptEditor";
import ProposalImages from "@/components/ProposalImages";
import ProposalText from "@/components/ProposalText";

export default function Home() {
  const [url, setUrl] = useState("");
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [proposal, setProposal] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingImages, setIsGeneratingImages] = useState(false);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState("");

  const generateImages = async (proposalText: string) => {
    setIsGeneratingImages(true);
    setImageError("");

    // 제안서 본문에서 핵심 내용 추출하여 이미지 프롬프트에 반영
    const summaryLines = proposalText
      .split("\n")
      .filter((l) => l.trim())
      .slice(0, 60)
      .join("\n")
      .slice(0, 1500);

    try {
      const res = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `아래 제안서 내용을 기반으로, 핵심 데이터와 흐름을 시각화한 인포그래픽 이미지 1장을 생성해주세요.

[제안서 내용]
${summaryLines}

[디자인 가이드]
- 플랫 디자인, 코발트 블루(#2563EB) + 라이트 그레이(#F1F5F9), 흰색 배경
- 제안서에 언급된 실제 수치(%, 금액, 기간 등)를 차트나 그래프에 반영
- 제안서의 주요 단계나 프로세스를 흐름도 또는 타임라인으로 표현
- 제안서에서 다루는 핵심 지표(KPI)를 시각적으로 강조
- 텍스트는 한국어로 선명하게 렌더링, 영문 약어(ROI, KPI 등)도 포함
- 해상도 높게, 전문 비즈니스 프레젠테이션 수준의 품질`,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setImages(data.images || []);
      } else {
        setImageError(data.error || "이미지 생성에 실패했습니다");
      }
    } catch (err) {
      console.error("이미지 생성 네트워크 오류:", err);
      setImageError("이미지 생성 중 네트워크 오류가 발생했습니다");
    } finally {
      setIsGeneratingImages(false);
    }
  };

  const handleGenerate = async () => {
    if (!url.trim()) return;
    setIsLoading(true);
    setError("");
    setProposal("");
    setImages([]);
    setImageError("");

    try {
      const scrapeRes = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!scrapeRes.ok) {
        throw new Error("URL에서 내용을 가져올 수 없습니다");
      }

      const { content } = await scrapeRes.json();

      const generateRes = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, prompt }),
      });

      if (!generateRes.ok) {
        const errorData = await generateRes.json().catch(() => ({}));
        throw new Error(errorData?.error || "제안서 생성에 실패했습니다");
      }

      const { proposal: generatedProposal } = await generateRes.json();
      setProposal(generatedProposal);

      // 제안서 생성 완료 후 비동기로 이미지 생성
      generateImages(generatedProposal);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다");
    } finally {
      setIsLoading(false);
    }
  };

  const hasOutput = proposal || isLoading;

  return (
    <div className="min-h-screen relative">
      <div className="bg-deco" />

      {/* 헤더 */}
      <header className="px-4 pt-6 pb-2 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="glass rounded-2xl px-6 py-4 flex items-center justify-between animate-fade-in-up">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[var(--accent)] flex items-center justify-center shadow-md shadow-[var(--accent)]/20">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">AI 제안서 생성기</h1>
                <p className="text-[11px] text-[var(--foreground)]/35 mt-0.5">URL 기반 자동 제안서 작성</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <span className="badge badge-accent">Opus 4.6</span>
              <span className="badge badge-neutral">OpenRouter</span>
            </div>
          </div>
        </div>
      </header>

      {/* 메인 */}
      <main className="px-4 py-4 md:px-8">
        <div className={`max-w-7xl mx-auto ${hasOutput ? "xl:grid xl:grid-cols-2 xl:gap-6 xl:items-start" : ""}`}>
          {/* 왼쪽 열: 입력 + 시각 자료 */}
          <div className="space-y-4">
            <div className="animate-fade-in-up" style={{ animationDelay: "0.05s" }}>
              <UrlInput
                url={url}
                onUrlChange={setUrl}
                onSubmit={handleGenerate}
                isLoading={isLoading}
              />
            </div>

            <div className="animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
              <PromptEditor
                prompt={prompt}
                onPromptChange={setPrompt}
              />
            </div>

            {error && (
              <div className="glass rounded-2xl p-5 border-l-4 border-red-400/80 animate-fade-in-up">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-red-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <p className="text-sm text-red-600/80">{error}</p>
                </div>
              </div>
            )}

            <ProposalImages
              images={images}
              isGeneratingImages={isGeneratingImages}
              imageError={imageError}
              proposalContent={proposal}
            />
          </div>

          {/* 오른쪽 열: 제안서 본문 */}
          {hasOutput && (
            <div className="mt-4 xl:mt-0 xl:sticky xl:top-6">
              <ProposalText
                content={proposal}
                isLoading={isLoading}
              />
            </div>
          )}
        </div>
      </main>

      {/* 푸터 */}
      <footer className="px-4 py-8 md:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="divider mb-4" />
          <p className="text-[11px] text-[var(--foreground)]/20 tracking-wide">
            Powered by OpenRouter &middot; Claude Opus 4.6 &middot; Gemini
          </p>
        </div>
      </footer>
    </div>
  );
}
