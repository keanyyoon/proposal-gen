import { NextRequest, NextResponse } from "next/server";

// 모델 우선순위: Nano Banana 2 > Nano Banana > Legacy
const MODELS = [
  "gemini-3.1-flash-image-preview",   // Nano Banana 2 — 90% 텍스트 정확도, 한국어 지원
  "gemini-2.5-flash-image",           // Nano Banana — 안정적, 빠름
  "gemini-2.0-flash-exp-image-generation", // Legacy fallback
];

async function tryGenerateWithModel(
  model: string,
  prompt: string,
  apiKey: string
): Promise<{ images: string[] } | { error: string; shouldFallback: boolean }> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ["TEXT", "IMAGE"],
        },
      }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const msg = errorData?.error?.message || response.statusText;
    const shouldFallback = response.status === 503 || response.status === 429 || response.status === 404;
    return { error: `${model}: ${msg}`, shouldFallback };
  }

  const data = await response.json();
  const parts = data.candidates?.[0]?.content?.parts || [];
  const images: string[] = [];

  for (const part of parts) {
    if (part.inlineData?.mimeType?.startsWith("image/")) {
      images.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
    }
  }

  if (images.length === 0) {
    return { error: `${model}: 이미지 없음`, shouldFallback: true };
  }

  return { images };
}

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "prompt가 필요합니다" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY가 설정되지 않았습니다" },
        { status: 500 }
      );
    }

    // 모델 순서대로 시도, 실패 시 다음 모델로 fallback
    const errors: string[] = [];
    for (const model of MODELS) {
      console.log(`[Image API] Trying model: ${model}`);
      const result = await tryGenerateWithModel(model, prompt, apiKey);

      if ("images" in result) {
        console.log(`[Image API] Success with ${model}, ${result.images.length} image(s)`);
        return NextResponse.json({ images: result.images });
      }

      errors.push(result.error);
      console.warn(`[Image API] ${result.error}`);

      if (!result.shouldFallback) {
        break;
      }
    }

    return NextResponse.json(
      { error: `모든 모델에서 이미지 생성 실패: ${errors.join(" → ")}` },
      { status: 500 }
    );
  } catch (err) {
    console.error("Image API error:", err);
    return NextResponse.json(
      { error: `이미지 생성 오류: ${err instanceof Error ? err.message : "알 수 없는 오류"}` },
      { status: 500 }
    );
  }
}
