import { loginSchema } from "@/lib/auth-schema";
import { connectToDatabase } from "@/lib/mongodb";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";
import { UserModel } from "@/models/User";

export async function POST(request: Request) {
  const body = loginSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: body.error.issues[0].message }, { status: 400 });
  }
  const { email, password } = body.data;

  try {
    await connectToDatabase();
    const user = await UserModel.findOne({ email }).select("+password").lean();
    // 帳號不存在時也做一次雜湊，避免從回應時間看出哪些 Email 有註冊
    const isValid = user
      ? await verifyPassword(password, user.password)
      : (await hashPassword(password), false);
    if (!user || !isValid) {
      return Response.json({ error: "Email 或密碼不正確" }, { status: 401 });
    }
    await createSession(user._id);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("登入失敗", error);
    return Response.json({ error: "登入失敗，請稍後再試" }, { status: 500 });
  }
}
