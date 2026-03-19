import "./globals.css";

export const metadata = {
  title: "山河四省高中生活",
  description: "SecondMe 授权 + AI 代理高中生活游戏"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body style={{ margin: 0, padding: 0, fontFamily: "system-ui, sans-serif", background: "#0b1220", color: "#f8fafc" }}>
        {children}
      </body>
    </html>
  );
}
