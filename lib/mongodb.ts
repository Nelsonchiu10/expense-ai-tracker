import mongoose from "mongoose";

// 開發模式熱更新會重新載入模組，把連線放在 globalThis 以免重複建立
const globalForMongoose = globalThis as typeof globalThis & {
  mongooseConnection?: Promise<typeof mongoose>;
};

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("缺少環境變數 MONGODB_URI");

  globalForMongoose.mongooseConnection ??= mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10_000,
  });

  try {
    return await globalForMongoose.mongooseConnection;
  } catch (error) {
    // 連線失敗時清掉快取，讓下次請求可以重試
    globalForMongoose.mongooseConnection = undefined;
    throw error;
  }
}
