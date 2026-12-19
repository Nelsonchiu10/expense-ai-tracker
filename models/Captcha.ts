import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const captchaSchema = new Schema(
  {
    token: { type: String, required: true, unique: true },
    code: { type: String, required: true },
    // TTL 索引：過期後由 MongoDB 自動刪除
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { versionKey: false },
);

type Captcha = InferSchemaType<typeof captchaSchema>;

export const CaptchaModel: Model<Captcha> =
  mongoose.models.Captcha ?? mongoose.model<Captcha>("Captcha", captchaSchema);
