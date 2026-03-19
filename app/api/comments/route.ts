import { NextResponse } from "next/server";

let comments: Array<{ id: number; name: string; text: string; avatar?: string; createdAt: string }> = [];
let nextId = 1;

export async function GET() {
  return NextResponse.json({ comments });
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = (body.name || "匿名") as string;
  const avatar = (body.avatar || "https://api.dicebear.com/6.x/initials/svg?seed=匿名") as string;
  const text = (body.text || "") as string;
  if (!text.trim()) {
    return NextResponse.json({ error: "内容不能为空" }, { status: 400 });
  }
  const comment = { id: nextId++, name, text, avatar, createdAt: new Date().toISOString() };
  comments = [comment, ...comments].slice(0, 50);
  return NextResponse.json({ comment });
}
