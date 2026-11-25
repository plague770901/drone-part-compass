import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";

export async function summarizeChanges(lines: string[]): Promise<string> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) throw new Error("AI 설정이 없습니다.");
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
  });
  const result = streamText({
    model: provider.responses("openai/gpt-6.1-sol"),
    maxRetries: 0,
    system:
      "당신은 주식회사 이디씨의 드론 부품 재고 담당 비서입니다. 지난 7일간의 공동 재고 변경 기록을 팀장에게 보고합니다. 한국어 존댓말로, 결론부터 간결하게 작성하세요. 형식: '핵심 요약'(2~3줄), '주요 변동'(증감 큰 부품 최대 5개), '재고 소진·주의 부품', '권장 조치'. 기록에 없는 내용은 추측하지 마세요. 마크다운 기호 없이 일반 텍스트와 '- ' 목록만 사용하세요.",
    messages: [{ role: "user", content: `변경 기록 (${lines.length}건):\n${lines.join("\n")}` }],
    providerOptions: {
      openai: { store: false, forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", include: ["reasoning.encrypted_content"] },
    },
  });
  const text = (await result.text).trim();
  if (!text) throw new Error("AI 요약 결과가 비어 있습니다.");
  return text;
}
