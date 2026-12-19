import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

export const USER_ROLES = ["user", "admin"] as const;

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // 存的是雜湊值；select: false 讓一般查詢不會帶出這個欄位
    password: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    // Vercel Blob 回傳的公開網址
    avatarUrl: { type: String, default: null },
    role: { type: String, enum: USER_ROLES, required: true, default: "user" },
  },
  { timestamps: true, versionKey: false },
);

type User = InferSchemaType<typeof userSchema>;

export const UserModel: Model<User> =
  mongoose.models.User ?? mongoose.model<User>("User", userSchema);
