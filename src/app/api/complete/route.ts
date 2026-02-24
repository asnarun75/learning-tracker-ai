import { NextRequest, NextResponse } from "next/server";
import { markTaskCompleted } from "@/lib/sheets";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { rowIndex } = body;

    if (!rowIndex || typeof rowIndex !== "number") {
      return NextResponse.json(
        { error: "rowIndex (number) is required" },
        { status: 400 }
      );
    }

    await markTaskCompleted(rowIndex);
    return NextResponse.json({ success: true, rowIndex });
  } catch (err) {
    console.error("[/api/complete]", err);
    return NextResponse.json(
      { error: "Failed to mark task complete", detail: String(err) },
      { status: 500 }
    );
  }
}
