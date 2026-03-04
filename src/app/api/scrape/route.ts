import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: "URL이 필요합니다" }, { status: 400 });
    }

    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ProposalGen/1.0)",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `URL을 가져올 수 없습니다 (${response.status})` },
        { status: 400 }
      );
    }

    const html = await response.text();

    // HTML에서 텍스트 추출 (간단한 방식)
    const content = html
      // script, style 태그 제거
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<nav[\s\S]*?<\/nav>/gi, "")
      .replace(/<footer[\s\S]*?<\/footer>/gi, "")
      // HTML 태그 제거
      .replace(/<[^>]+>/g, " ")
      // HTML 엔티티 디코딩
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      // 연속 공백/줄바꿈 정리
      .replace(/\s+/g, " ")
      .trim()
      // 최대 길이 제한 (토큰 절약)
      .slice(0, 15000);

    return NextResponse.json({ content });
  } catch {
    return NextResponse.json(
      { error: "URL 처리 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
