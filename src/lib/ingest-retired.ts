import { NextResponse } from "next/server";

export function ingestRetired() {
  return NextResponse.json(
    { error: "这个接口不再保存内容。请把档案提交到仓库，格式见 content/README.md。" },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}
