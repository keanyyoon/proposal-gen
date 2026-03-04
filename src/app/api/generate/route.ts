import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { content, prompt } = await req.json();

    if (!content || !prompt) {
      return NextResponse.json(
        { error: "content와 prompt가 필요합니다" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENROUTER_API_KEY가 설정되지 않았습니다" },
        { status: 500 }
      );
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "anthropic/claude-opus-4-6",
        messages: [
          {
            role: "system",
            content: prompt,
          },
          {
            role: "user",
            content: `다음은 웹페이지에서 추출한 내용입니다. 이 내용을 기반으로 제안서를 작성해주세요.\n\n---\n\n${content}`,
          },
        ],
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return NextResponse.json(
        { error: `AI API 오류: ${errorData?.error?.message || response.statusText}` },
        { status: 500 }
      );
    }

    const data = await response.json();
    const proposal = data.choices?.[0]?.message?.content || "제안서를 생성할 수 없습니다.";

    return NextResponse.json({ proposal });
  } catch (err) {
    console.error("Generate API error:", err);
    return NextResponse.json(
      { error: `제안서 생성 중 오류: ${err instanceof Error ? err.message : "알 수 없는 오류"}` },
      { status: 500 }
    );
  }
}
