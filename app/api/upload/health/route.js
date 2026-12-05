import { NextResponse } from "next/server";

export async function GET() {
  try {
    return NextResponse.json({ ok: true, message: "upload service reachable" });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
