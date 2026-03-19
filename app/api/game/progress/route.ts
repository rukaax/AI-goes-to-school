import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { scoreChoice } from "@/lib/game-engine";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { eventId, choice } = body;
    if (!eventId || !choice) return NextResponse.json({ error: "eventId and choice required" }, { status: 400 });

    const scoreDelta = scoreChoice(Number(eventId), String(choice));
    await query("INSERT INTO choices (event_id, choice_text, score_delta, created_at) VALUES ($1,$2,$3,now())", [eventId, choice, scoreDelta]);
    return NextResponse.json({ message: `你选择了 ${choice}，得分变化 ${scoreDelta}` });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "server error" }, { status: 500 });
  }
}
