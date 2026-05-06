import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-secret");
  if (secret !== process.env.LOKALISE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Trigger revalidation of pages using ISR
  const locales = ["en", "fr", "de"];
  for (const locale of locales) {
    revalidatePath(`/${locale}`);
  }

  return NextResponse.json({ revalidated: true });
}
