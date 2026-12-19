import { z } from "zod";

export const PASSWORD_MIN_LENGTH = 8;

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
  // 正確的驗證碼只寫在註冊 API，這個檔案會被送到瀏覽器
  inviteCode: z.string("請輸入驗證碼").trim().min(1, "請輸入驗證碼").max(100, "驗證碼不正確"),
});

export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  role: "user" | "admin";
  avatarUrl: string | null;
};
