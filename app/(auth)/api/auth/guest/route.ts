import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { signIn } from "@/app/(auth)/auth";
import { isDevelopmentEnvironment } from "@/lib/constants";

function getSafeRedirectUrl(
  redirectUrl: string | null,
  requestUrl: string
): string {
  if (!redirectUrl) {
    return "/";
  }

  try {
    const url = new URL(redirectUrl, requestUrl);
    const requestOrigin = new URL(requestUrl).origin;

    if (url.origin !== requestOrigin) {
      return "/";
    }

    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const redirectUrl = getSafeRedirectUrl(
    searchParams.get("redirectUrl"),
    request.url
  );

  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
    secureCookie: !isDevelopmentEnvironment,
  });

  if (token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return signIn("guest", { redirect: true, redirectTo: redirectUrl });
}
