import { NextResponse } from "next/server";

// HTTP Basic auth for the dashboard. Username is ignored.
export function middleware(req) {
  const pw = process.env.ADMIN_PASSWORD;
  const [scheme, enc] = (req.headers.get("authorization") || "").split(" ");
  if (pw && scheme === "Basic" && enc) {
    try {
      const given = atob(enc).split(":").slice(1).join(":");
      if (given === pw) return NextResponse.next();
    } catch {}
  }
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Dashboard"' },
  });
}
export const config = { matcher: ["/admin/:path*"] };
