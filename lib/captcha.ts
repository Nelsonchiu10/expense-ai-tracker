import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { CaptchaModel } from "@/models/Captcha";
import { CAPTCHA_LENGTH } from "./auth-schema";
import { connectToDatabase } from "./mongodb";

const COOKIE_NAME = "captcha";
const VALID_MINUTES = 10;

// 不用 0/O、1/I/L 這些容易看錯的字
const DIGITS = "23456789";
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ";

function randomCode() {
  const pick = (characters: string) => characters[randomInt(characters.length)];
  // 至少一個數字和一個字母，其餘隨機，最後打亂順序
  const code = [pick(DIGITS), pick(LETTERS)];
  while (code.length < CAPTCHA_LENGTH) code.push(pick(DIGITS + LETTERS));
  for (let i = code.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [code[i], code[j]] = [code[j], code[i]];
  }
  return code.join("");
}

// 答案只存在資料庫，瀏覽器只會拿到隨機 token 和圖片
export async function createCaptcha() {
  const code = randomCode();
  const token = randomBytes(24).toString("base64url");
  const expiresAt = new Date(Date.now() + VALID_MINUTES * 60 * 1000);
  await connectToDatabase();
  await CaptchaModel.create({ token, code, expiresAt });
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    expires: expiresAt,
  });
  return code;
}

// 不管對錯都只能用一次，避免拿同一張圖一直猜
export async function verifyCaptcha(answer: string) {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return false;
  await connectToDatabase();
  const captcha = await CaptchaModel.findOneAndDelete({ token }).lean();
  if (!captcha || captcha.expiresAt <= new Date()) return false;
  return captcha.code === answer.toUpperCase();
}
