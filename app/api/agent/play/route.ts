import { NextResponse } from "next/server";

const MODEL_URL = "https://api.bigmodel.cn/inference/v1/models/glm-4.7-flash";

function scoreFromText(text: string) {
  if (text.includes("复习") || text.includes("努力")) return { choice: "study", score: 90, feedback: "你选择努力复习，收获高分。" };
  if (text.includes("休息") || text.includes("睡觉")) return { choice: "rest", score: 75, feedback: "你选择休息，保持身心平衡。" };
  return { choice: "default", score: 82, feedback: "正常选择，保持中庸。" };
}

export async function POST(request: Request) {
  const body = await request.json();
  const messages = body.messages || [];
  const prompt = messages.map((m: any) => `${m.role}: ${m.content}`).join("\n") + "\n请你以高中生身份给出下一步选择并简要总结。";

  const apiKey = process.env.BIGMODEL_API_KEY;
  if (!apiKey) {
    const fallback = scoreFromText(prompt);
    return NextResponse.json({
      id: `agent-${Date.now()}`,
      choices: [{ index: 0, message: { role: "assistant", content: `AI 选择: ${fallback.choice}` }, finish_reason: "stop" }],
      game_result: fallback,
      warning: "BIGMODEL_API_KEY 未配置，使用本地简易评分。"
    });
  }

  try {
    const generative = await fetch(MODEL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        input: prompt,
        parameters: { max_output_tokens: 256, temperature: 0.7 }
      })
    });

    if (!generative.ok) {
      const errorText = await generative.text();
      console.error("BigModel error", errorText);
      throw new Error(`BigModel request failed: ${generative.status}`);
    }

    const text = await generative.text();
    let raw: any = text;
    let content = text;
    try {
      raw = JSON.parse(text);
      content = (raw?.output?.[0]?.data?.[0]?.text || text).toString();
    } catch {
      if (text.trim().startsWith("<!DOCTYPE html") || text.trim().startsWith("<html")) {
        content = "AI 未返回可用文本（可能 API 地址错误或权限问题）。";
      } else {
        content = text;
      }
    }
    const score = scoreFromText(content);
    return NextResponse.json({
      id: `agent-${Date.now()}`,
      choices: [{ index: 0, message: { role: "assistant", content }, finish_reason: "stop" }],
      game_result: score,
      raw
    });
  } catch (error: any) {
    const fallback = scoreFromText(prompt);
    return NextResponse.json({
      id: `agent-${Date.now()}`,
      choices: [{ index: 0, message: { role: "assistant", content: `AI 选择: ${fallback.choice}` }, finish_reason: "stop" }],
      game_result: fallback,
      error: error.message
    });
  }
}
