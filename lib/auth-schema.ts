import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;
export const CAPTCHA_LENGTH = 4;

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email 太長")
  .pipe(z.email("Email 格式不正確"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "請輸入密碼").max(128, "密碼最多 128 個字"),
});

// 不接受 role，避免有人註冊時把自己設成 admin
export const registerSchema = z.object({
  name: z.string().trim().min(1, "請輸入名字").max(50, "名字最多 50 個字"),
  email,
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `密碼至少要 ${PASSWORD_MIN_LENGTH} 個字`)
    .max(128, "密碼最多 128 個字"),
  captcha: z
    .string("請輸入驗證碼")
    .trim()
    .length(CAPTCHA_LENGTH, `請輸入圖片中的 ${CAPTCHA_LENGTH} 個字`),
});

export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  role: "user" | "admin";
  avatarUrl: string | null;
};
