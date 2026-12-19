import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const sessionSchema = new Schema(
  {
    // 只存 token 的雜湊值，資料庫外洩時也無法拿來登入
    tokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    // TTL 索引：過期後由 MongoDB 自動刪除
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true, versionKey: false },
);

type Session = InferSchemaType<typeof sessionSchema>;

export const SessionModel: Model<Session> =
  mongoose.models.Session ?? mongoose.model<Session>("Session", sessionSchema);
