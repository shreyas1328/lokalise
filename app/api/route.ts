import { NextRequest, NextResponse } from "next/server";
import { WebhookPayload } from "@/types/lokalise";
import { revalidatePath } from "next/cache";

const SUPPORTED_LOCALES = ["en", "fr", "de", "es"] as const;

type Locale = (typeof SUPPORTED_LOCALES)[number];

export async function POST(req: NextRequest): Promise<NextResponse> {
  // Verify secret
  const secret = req.headers.get("x-secret");
  if (!secret || secret !== process.env.LOKALISE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let payload: WebhookPayload;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  console.log("Lokalise webhook received:", payload.event);
  if (payload.event === "project.translation.updated") {
    try {
      // Revalidate all locale paths
      SUPPORTED_LOCALES.forEach((locale: Locale) => {
        revalidatePath(`/${locale}`);
        revalidatePath(`/${locale}/home`); // add your routes here
      });
      // Or revalidate the translations API route cache
      revalidatePath("/api/translations");
      return NextResponse.json({
        revalidated: true,
        locale: payload.translation.language_iso,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Revalidation error:", error);
      return NextResponse.json(
        { error: "Revalidation failed" },
        { status: 500 },
      );
    }
  }
  return NextResponse.json({ received: true });
}
