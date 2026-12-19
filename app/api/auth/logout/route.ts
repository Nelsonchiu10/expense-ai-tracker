import { deleteSession } from "@/lib/session";

export async function POST() {
  try {
    await deleteSession();
    return Response.json({ ok: true });
  } catch (error) {
    console.error("登出失敗", error);
    return Response.json({ error: "登出失敗，請稍後再試" }, { status: 500 });
  }
}
