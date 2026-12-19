import { registerSchema } from "@/lib/auth-schema";
import { verifyCaptcha } from "@/lib/captcha";
import { connectToDatabase } from "@/lib/mongodb";
import { hashPassword } from "@/lib/password";
import { createSession } from "@/lib/session";
import { UserModel } from "@/models/User";

const DUPLICATE_KEY = 11000;

export async function POST(request: Request) {
  const body = registerSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: body.error.issues[0].message }, { status: 400 });
  }
  const { name, email, password, captcha } = body.data;

  try {
    if (!(await verifyCaptcha(captcha))) {
      return Response.json({ error: "驗證碼不正確或已過期，請重新輸入" }, { status: 403 });
    }
    await connectToDatabase();
    // 等 email 的唯一索引建好，才能擋住重複註冊
    await UserModel.init();
    const user = await UserModel.create({
      name,
      email,
      password: await hashPassword(password),
    });
    await createSession(user._id);
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === DUPLICATE_KEY) {
      return Response.json({ error: "這個 Email 已經註冊過了" }, { status: 409 });
    }
    console.error("註冊失敗", error);
    return Response.json({ error: "註冊失敗，請稍後再試" }, { status: 500 });
  }
}
