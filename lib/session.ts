import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { Types } from "mongoose";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { SessionModel } from "@/models/Session";
import { UserModel } from "@/models/User";
import type { CurrentUser } from "./auth-schema";
import { connectToDatabase } from "./mongodb";

const COOKIE_NAME = "session";
const SESSION_DAYS = 30;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: Types.ObjectId) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await connectToDatabase();
  await SessionModel.create({ tokenHash: hashToken(token), userId, expiresAt });
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function deleteSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return;
  await connectToDatabase();
  await SessionModel.deleteOne({ tokenHash: hashToken(token) });
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  // 登入狀態要在每次請求時檢查，不能被預先產生
  await connection();

  await connectToDatabase();
  // TTL 清除會有延遲，所以查詢時也要檢查是否過期
  const session = await SessionModel.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  }).lean();
  if (!session) return null;

  const user = await UserModel.findById(session.userId).lean();
  if (!user) return null;
  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
    avatarUrl: user.avatarUrl ?? null,
  };
}
