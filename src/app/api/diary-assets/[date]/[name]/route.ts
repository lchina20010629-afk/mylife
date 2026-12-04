import { diaryAssetFile, loadDiaryAsset } from "@/lib/diary-asset";

const miss = { "Cache-Control": "no-store" };

export async function GET(_request: Request, context: { params: Promise<{ date: string; name: string }> }) {
  const { date, name } = await context.params;
  if (!diaryAssetFile(date, name)) {
    return Response.json({ error: "找不到这张图片" }, { status: 404, headers: miss });
  }
  const { connection } = await import("next/server");
  await connection();
  try {
    const asset = await loadDiaryAsset(date, name);
    if (!asset) return Response.json({ error: "找不到这张图片" }, { status: 404, headers: miss });
    return Response.json(asset, {
      headers: { "Cache-Control": "public, max-age=3600" },
    });
  } catch {
    return Response.json({ error: "图片档案读不了" }, { status: 500, headers: miss });
  }
}
