import qs from "querystring";

const AUTH_BASE = "https://go.second.me/oauth/";
const USER_INFO_URL = "https://api.mindverse.com/gate/lab/api/user/me";

export function buildAuthUrl(state: string) {
  const q = qs.stringify({
    response_type: "code",
    client_id: process.env.SECONDME_CLIENT_ID,
    redirect_uri: `${process.env.NEXTAUTH_URL}/api/auth/callback`,
    scope: "user.info user.info.shades",
    state
  });
  return `${AUTH_BASE}?${q}`;
}

export async function fetchAccessToken(code: string) {
  const params = {
    grant_type: "authorization_code",
    code,
    client_id: process.env.SECONDME_CLIENT_ID,
    client_secret: process.env.SECONDME_CLIENT_SECRET,
    redirect_uri: `${process.env.NEXTAUTH_URL}/api/auth/callback`
  };

  const res = await fetch("https://api.mindverse.com/gate/lab/api/oauth/token/code", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params as any)
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`SecondMe token request failed: ${res.status} ${text}`);
  }
  return res.json();
}

export async function fetchUserInfo(accessToken: string) {
  const res = await fetch(USER_INFO_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json"
    }
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`SecondMe user info failed: ${res.status} ${text}`);
  }
  const json = await res.json();
  if (json?.data) return json.data;
  return json;
}
