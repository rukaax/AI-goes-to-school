import { NextResponse, NextRequest } from "next/server";
import { fetchAccessToken, fetchUserInfo } from "@/lib/secondme";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.json({ error: "code missing" }, { status: 400 });
  }

  try {
    const tokenData: any = await fetchAccessToken(code);
    const data = tokenData.data || tokenData;
    const accessToken = data?.accessToken || data?.access_token || tokenData?.access_token;
    const tokenType = data?.tokenType || data?.token_type || "Bearer";
    const expiresIn = data?.expiresIn || data?.expires_in || 7200;
    if (!accessToken) {
      throw new Error(`Token exchange failed: ${JSON.stringify(tokenData)}`);
    }

    const userInfoRaw: any = await fetchUserInfo(accessToken).catch(() => ({}));
    const userInfo = userInfoRaw?.data || userInfoRaw || {};
    const secondmeId = userInfo.id || userInfo.userId || userInfo.secondme_id || "unknown";
    const nickname = userInfo.nickname || userInfo.name || userInfo.nick || "SecondMe用户";
    const email = userInfo.email || userInfo.user?.email || "";
    const avatar = userInfo.avatar || userInfo.shades?.avatar || userInfo.user?.avatar || "";

    await query(
      `INSERT INTO users (secondme_id, nickname, email, access_token, token_type, expires_at, updated_at) VALUES ($1,$2,$3,$4,$5,$6,now()) ON CONFLICT (secondme_id) DO UPDATE SET nickname = EXCLUDED.nickname, access_token = EXCLUDED.access_token, expires_at = EXCLUDED.expires_at, updated_at = now()`,
      [secondmeId, nickname, email, accessToken, tokenType, expiresIn ? new Date(Date.now() + Number(expiresIn) * 1000) : null]
    );

    const response = NextResponse.redirect(new URL("/", request.url));
    response.cookies.set("secondme_token", accessToken, {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production"
    });
    return response;
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "oauth error" }, { status: 500 });
  }
}
