import { NextResponse } from "next/server";
import type { ApiResponse } from "@/types";

/** Every API route answers with { success, message, data? }. */
export function success<T = null>(message: string, data?: T, status = 200) {
  return NextResponse.json<ApiResponse<T>>(
    { success: true, message, data },
    { status },
  );
}

export function failure(message: string, status = 400) {
  return NextResponse.json<ApiResponse>({ success: false, message }, { status });
}
