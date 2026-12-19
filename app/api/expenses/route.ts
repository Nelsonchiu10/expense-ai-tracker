import { z } from "zod";
import { analyzeExpense } from "@/lib/analyze-expense";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/session";
import { ExpenseModel } from "@/models/Expense";
import { UserModel } from "@/models/User";

const bodySchema = z.object({ text: z.string().trim().min(1).max(1000) });

// YYYY 查整年，YYYY-MM 查單月
const periodSchema = z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/);

export async function GET(request: Request) {
  let user;
  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error("讀取登入狀態失敗", error);
    return Response.json({ error: "系統忙碌中，請稍後再試" }, { status: 500 });
  }
  if (!user) return Response.json({ error: "請先登入" }, { status: 401 });

  const period = periodSchema.safeParse(
    new URL(request.url).searchParams.get("period"),
  );
  if (!period.success) {
    return Response.json({ error: "period 格式必須是 YYYY 或 YYYY-MM" }, { status: 400 });
  }

  const isYear = period.data.length === 4;
  const firstMonth = isYear ? `${period.data}-01` : period.data;
  const lastMonth = isYear ? `${period.data}-12` : period.data;

  try {
    await connectToDatabase();
    // 共同記帳本：登入的人都看得到所有紀錄
    const records = await ExpenseModel.find({
      date: { $gte: `${firstMonth}-01`, $lte: `${lastMonth}-31` },
    })
      .sort({ date: -1, createdAt: -1 })
      .populate<{ userId: { name: string } | null }>({
        path: "userId",
        select: "name",
        model: UserModel,
      })
      .lean();
    const expenses = records.map(({ userId, ...record }) => ({
      ...record,
      // 每筆都有 userId；只有帳號事後從資料庫被刪掉時才會找不到名字
      userName: userId?.name ?? "已刪除的使用者",
    }));
    return Response.json({ expenses });
  } catch (error) {
    console.error("讀取 MongoDB 失敗", error);
    return Response.json({ error: "讀取失敗，請稍後再試" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let user;
  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error("讀取登入狀態失敗", error);
    return Response.json({ error: "系統忙碌中，請稍後再試" }, { status: 500 });
  }
  if (!user) return Response.json({ error: "請先登入" }, { status: 401 });

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "請輸入 1 到 1000 字的文字" }, { status: 400 });
  }
  const { text } = body.data;

  let records;
  try {
    records = await analyzeExpense(text);
  } catch (error) {
    console.error("OpenAI 分析失敗", error);
    return Response.json({ error: "AI 分析失敗，請稍後再試" }, { status: 502 });
  }

  if (records.length === 0) {
    return Response.json(
      { error: "找不到記帳內容，請寫上項目和金額，例如：午餐牛肉麵 150 元" },
      { status: 422 },
    );
  }

  try {
    await connectToDatabase();
    const saved = await ExpenseModel.insertMany(
      records.map((record) => ({ ...record, rawText: text, userId: user.id })),
    );
    const expenses = saved.map((expense) => ({
      ...expense.toObject(),
      userId: undefined, // 前端只需要名字
      userName: user.name,
    }));
    return Response.json({ expenses }, { status: 201 });
  } catch (error) {
    console.error("寫入 MongoDB 失敗", error);
    return Response.json({ error: "儲存失敗，請稍後再試" }, { status: 500 });
  }
}
