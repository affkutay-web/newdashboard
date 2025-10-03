import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";


export function middleware(req: NextRequest) {
const isLogin = req.nextUrl.pathname.startsWith("/login");
const authed = req.cookies.get("auth")?.value === "1";
if (!authed && !isLogin) return NextResponse.redirect(new URL("/login", req.url));
if (authed && isLogin) return NextResponse.redirect(new URL("/", req.url));
return NextResponse.next();
}


export const config = { matcher: ["/((?!_next|favicon.ico|api/login).*)"] };