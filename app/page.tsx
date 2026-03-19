"use client";

import { useEffect, useMemo, useState } from "react";
import { events } from "@/lib/game-data";

type EventType = (typeof events)[number];

export default function HomePage() {
  const [user, setUser] = useState<any>(null);
  const [avatar, setAvatar] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [score, setScore] = useState(50);
  const [history, setHistory] = useState<string[]>([]);
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<any[]>([]);
  const [status, setStatus] = useState("");

  const completed = currentPage >= events.length;

  useEffect(() => {
    async function load() {
      const userRes = await fetch("/api/user/me");
      if (userRes.ok) {
        const data = await userRes.json();
        if (data.user) {
          setUser(data.user);
          const pic = data.user.avatar || data.user.shades?.avatar || data.user.avatar_url || data.user.user?.avatar || data.user.user?.shades?.avatar || "";
          const name = data.user.nickname || data.user.name || data.user.nick || data.user.user?.nickname || data.user.user?.name || "学生";
          setAvatar(pic || `https://api.dicebear.com/6.x/initials/svg?seed=${encodeURIComponent(name)}`);
        }
      }
      const cRes = await fetch("/api/comments");
      if (cRes.ok) {
        const data = await cRes.json();
        setComments(data.comments || []);
      }
    }
    load();
  }, []);

  const login = () => { window.location.href = "/api/auth/url"; };

  const choose = async (event: EventType, choice: { text: string; score: number }) => {
    const nextScore = score + choice.score;
    setScore(nextScore);
    setHistory((prev) => [...prev, `${event.id}. ${choice.text} (${choice.score >= 0 ? "+" : ""}${choice.score})`]);
    await fetch("/api/game/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId: event.id, choice: choice.text })
    });
    setCurrentPage((p) => p + 1);
  };

  const submitComment = async () => {
    if (!commentText.trim()) return;
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: user?.nickname || user?.name || "anonymous", avatar, text: commentText.trim() })
    });
    if (res.ok) {
      setCommentText("");
      const cRes = await fetch("/api/comments");
      if (cRes.ok) {
        const data = await cRes.json();
        setComments(data.comments || []);
      }
      setStatus("Comment submitted");
    }
  };

  const resultText = useMemo(() => {
    if (score <= 0) return "Game over: You fell from the rooftop under pressure.";
    if (score < 40) return "Low ending: You barely survive high school stress.";
    if (score < 70) return "Mid ending: You make some progress under pressure.";
    return "Graduation ending: You finish with growth and reflection.";
  }, [score]);

  const palette = {
    surface: "#fff9ed",
    card: "#fff6e1",
    border: "#f3d999",
    primary: "#8b6f3b",
    onPrimary: "#ffffff",
    darkText: "#221a0f"
  };

  return (
    <main style={{ minHeight: "100vh", background: "radial-gradient(circle at top, #fef8e7, #f4e7c0 42%, #f2dfad 100%)", color: palette.darkText, padding: 12 }}>
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <header style={{ marginBottom: 12, padding: 12, borderRadius: 14, border: `1px solid ${palette.border}`, background: palette.surface, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "1.8rem", fontWeight: 800 }}>山河四省高中生活</div>
            <div style={{ color: "#6d4a1e", marginTop: 4 }}>Material 3 浅金像素风</div>
          </div>
          <div>
            {user ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8, border: `1px solid ${palette.border}`, borderRadius: 999, padding: 6, background: "#fffdfa" }}>
                <img src={avatar} alt="avatar" style={{ width: 32, height: 32, borderRadius: 999, border: "1px solid #d4ac5f" }} />
                <span>{user.nickname || user.name || "学生"}</span>
              </div>
            ) : (
              <button onClick={login} style={{ border: 0, borderRadius: 10, background: palette.primary, color: palette.onPrimary, fontWeight: 700, padding: "8px 12px" }}>SecondMe 登录</button>
            )}
          </div>
        </header>

        {!user ? (
          <section style={{ border: `1px solid ${palette.border}`, borderRadius: 14, background: palette.card, padding: 14 }}>
            <h2 style={{ margin: 0 }}>请先登录</h2>
            <p style={{ margin: 0 }}>登录后即可继续剧情和发布评论。</p>
          </section>
        ) : (
          <>
            <section style={{ border: `1px solid ${palette.border}`, borderRadius: 14, background: palette.card, padding: 14, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 700 }}>当前分数</div>
                  <div style={{ fontSize: "1.4rem", fontWeight: 800 }}>{score}</div>
                </div>
                <div>章节 {Math.min(currentPage + 1, events.length)}/{events.length}</div>
              </div>
              {history.length > 0 && <div style={{ marginTop: 6 }}>最近选择：{history[history.length - 1]}</div>}
            </section>

            {!completed ? (
              <section style={{ border: `1px solid ${palette.border}`, borderRadius: 14, background: "#fff8e6", padding: 14, marginBottom: 10 }}>
                <div style={{ fontWeight: 800, marginBottom: 8 }}>{events[currentPage].id}. {events[currentPage].title}</div>
                <div style={{ marginBottom: 10 }}>{events[currentPage].text}</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {events[currentPage].choices.map((c) => (
                    <button key={c.text} onClick={() => choose(events[currentPage], c)} style={{ border: 0, borderRadius: 8, background: "#d4ac5f", color: "#2e1c00", fontWeight: 700, padding: "8px 10px" }}>{c.text}</button>
                  ))}
                </div>
              </section>
            ) : (
              <section style={{ border: `1px solid ${palette.border}`, borderRadius: 14, background: "#fff8e6", padding: 14, marginBottom: 10 }}>
                <div style={{ fontWeight: 800 }}>游戏结束</div>
                <div>{resultText}</div>
                <div style={{ marginTop: 10, borderTop: "1px dashed #d6b559", paddingTop: 10 }}>
                  <div style={{ fontWeight: 800 }}>【结局一：毕业与反思】</div>
                  <div>在这样的环境下，你熬过了三年。在此期间，你抑郁过，你自闭过。你曾因一次考试失利而懊恼，也曾因某些事情而高兴。在教育内卷的背景下，每个人都在竞争，许多人上大学的途径便只有内卷，甚至出现补习2年以上的情况。</div>
                  <div style={{ marginTop: 8, fontWeight: 700 }}>【反思与提问】</div>
                  <div>“学生厌学率越来越高，是学生的错吗？”</div>
                  <div>“青少年群体中抑郁症患病率逐渐升高”</div>
                  <div>“校领导们都去过这种学校吗？”</div>
                  <div>“故意制造焦虑来查‘抬头率’，学校还是人吗？”</div>
                  <div style={{ marginTop: 8, fontWeight: 700 }}>【最终愿望】</div>
                  <div>愿我们的后代可以免受这样的苦难。（也许我们不会有后代…吧？）愿学校回到“教书育人”的本质上，而不是一味地看重升学率等“形式主义”。</div>
                  <div style={{ marginTop: 8, fontWeight: 700 }}>你还有什么想说的吗？欢迎评论！</div>
                  <div style={{ marginTop: 8, fontStyle: "italic" }}>【结尾寄语】愿天下学子都有一个健康快乐的青春——RukaaX。</div>
                </div>
              </section>
            )}

            {completed && (
              <section style={{ border: `1px solid ${palette.border}`, borderRadius: 14, background: "#fff8e6", padding: 14 }}>
                <div style={{ fontWeight: 800, marginBottom: 8 }}>评论区</div>
                <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                  <input value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="写下你的评论..." style={{ flex: 1, borderRadius: 8, border: `1px solid ${palette.border}`, padding: 8 }} />
                  <button onClick={submitComment} style={{ border: 0, borderRadius: 8, background: "#8b6f3b", color: "white", fontWeight: 700, padding: "8px 12px" }}>发布</button>
                </div>
                {status && <div style={{ marginBottom: 8 }}>{status}</div>}
                <div style={{ display: "grid", gap: 8 }}>
                  {comments.length === 0 ? <div style={{ color: "#674916" }}>还没有评论，快来第一条。</div> : comments.map((c) => (
                    <div key={c.id} style={{ display: "flex", gap: 8, alignItems: "flex-start", border: `1px solid ${palette.border}`, borderRadius: 8, padding: 8, background: "white" }}>
                      <img src={c.avatar || `https://api.dicebear.com/6.x/initials/svg?seed=${encodeURIComponent(c.name || "匿名")}`} alt="avatar" style={{ width: 32, height: 32, borderRadius: 999, border: "1px solid #b49446" }} />
                      <div>
                        <div style={{ fontWeight: 700 }}>{c.name}</div>
                        <div>{c.text}</div>
                        <div style={{ fontSize: "0.75rem", color: "#5d4218" }}>{new Date(c.createdAt).toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
