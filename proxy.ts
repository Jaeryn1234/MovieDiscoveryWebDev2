/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This proxy runs before each request (except static files and images).
 * It refreshes the user's Supabase session.
 */

import { type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // Run on every route except static files and images
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
