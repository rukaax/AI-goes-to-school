import { NextResponse, NextRequest } from "next/server";
import { fetchUserInfo } from "@/lib/secondme";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("secondme_token")?.value;
  if (!token) {
    return NextResponse.json({ user: null });
  }

  try {
    const userInfo = await fetchUserInfo(token);
    const user = userInfo?.data || userInfo;
    return NextResponse.json({ user });
  } catch (err: any) {
    try {
      const res = await query("SELECT secondme_id, nickname, email FROM users WHERE access_token = $1 LIMIT 1", [token]);
      if (res.rowCount > 0) {
        return NextResponse.json({ user: res.rows[0] });
      }
    } catch (dbErr) {
      console.error("user/me db fallback error", dbErr);
    }
    return NextResponse.json({ user: null, error: err.message || "Failed to fetch user info" });
  }
}
