import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Same-origin stand-in for a SegmiQ listing photograph. The slug is already public. */
export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string; index: string }> },
) {
  const { slug, index } = await context.params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !/^\d{1,2}$/.test(index)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const origin = (process.env.SEGMIQ_APP_URL || process.env.SEGMIQ_API_URL || "")
    .trim()
    .replace(/\/$/, "");
  if (!origin || origin.includes("your-segmiq") || origin.includes("example")) {
    return new NextResponse("Not found", { status: 404 });
  }

  const upstream = await fetch(
    `${origin}/api/public/listing-pages/media?slug=${encodeURIComponent(slug)}&index=${index}`,
    { cache: "no-store", redirect: "follow" },
  );
  if (!upstream.ok) return new NextResponse("Not found", { status: 404 });
  const type = upstream.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(upstream.body, {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
