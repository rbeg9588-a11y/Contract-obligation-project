// ============================================================
// AI ANALYSIS API ROUTE
// Uses z-ai-web-dev-sdk to generate natural-language summaries
// Falls back to rule-based extraction if AI unavailable.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { extractContractData } from "@/lib/ai-extraction";

export const runtime = "nodejs";
export const maxDuration = 60;

interface AnalyzeRequest {
  text: string;
  fileName?: string;
  useAI?: boolean;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AnalyzeRequest;
    const { text, fileName, useAI = true } = body;

    if (!text || typeof text !== "string" || text.trim().length < 20) {
      return NextResponse.json(
        { error: "Contract text is required (min 20 characters)." },
        { status: 400 },
      );
    }

    // Step 1: Always run rule-based extraction (structured data)
    const extraction = extractContractData(text, fileName);

    // Step 2: Optionally enrich the summary with AI
    let aiSummary = extraction.aiSummary;
    let aiUsed = false;

    if (useAI && text.length < 20000) {
      try {
        const zai = await ZAI.create();
        const prompt = `You are JARVIS Contracts, an AI assistant that summarizes legal documents for obligation tracking. You DO NOT provide legal advice.

Analyze the following contract and produce a concise executive summary (max 180 words) covering:
1. Contract type and parties
2. Key dates (effective, expiry, renewal)
3. Number and nature of obligations
4. Risk level and main risk drivers
5. Top 3 action items

End with a brief disclaimer: "This summary is informational only and does not constitute legal advice."

Contract text:
"""
${text.slice(0, 6000)}
"""
`;
        const completion = await zai.chat.completions.create({
          messages: [
            { role: "system", content: "You are JARVIS Contracts, a precise legal document summarization assistant. You never give legal advice. You always include the disclaimer." },
            { role: "user", content: prompt },
          ],
          thinking: { type: "disabled" },
          temperature: 0.4,
        });
        const content = completion.choices?.[0]?.message?.content;
        if (content && content.trim().length > 50) {
          aiSummary = content.trim();
          aiUsed = true;
        }
      } catch (err) {
        console.warn("[AI] z-ai SDK call failed, using rule-based summary:", err);
      }
    }

    return NextResponse.json({
      success: true,
      extraction: {
        ...extraction,
        aiSummary,
      },
      aiUsed,
      modelUsed: aiUsed ? "glm-4.6" : "rule-based-v1",
      processedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[AI Analyze] Error:", err);
    return NextResponse.json(
      { error: "Failed to analyze contract. Please try again." },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: "online",
    service: "JARVIS Contracts AI Engine",
    models: ["glm-4.6", "rule-based-v1"],
    disclaimer: "JARVIS Contracts provides AI-assisted summaries for informational purposes only. It does not constitute legal advice.",
  });
}
