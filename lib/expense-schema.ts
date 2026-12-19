import { z } from "zod";

export const EXPENSE_TYPES = ["expense", "income"] as const;

export const CATEGORIES = [
  "餐飲",
  "交通",
  "購物",
  "娛樂",
  "居家",
  "醫療",
  "教育",
  "薪資",
  "其他",
] as const;

export const analysisSchema = z.object({
  records: z.array(
    z.object({
      type: z.enum(EXPENSE_TYPES).describe("支出為 expense，收入為 income"),
      amount: z.number().positive().describe("金額，一律為正數"),
      currency: z.string().describe("ISO 4217 幣別代碼，例如 TWD"),
      category: z.enum(CATEGORIES),
      description: z.string().describe("簡短描述，例如：午餐牛肉麵"),
      date: z.iso.date().describe("發生日期，格式 YYYY-MM-DD"),
    }),
  ),
});

export type AnalyzedRecord = z.infer<typeof analysisSchema>["records"][number];
export type SavedExpense = AnalyzedRecord & {
  _id: string;
  userName: string;
  rawText: string;
  createdAt: string;
  updatedAt: string;
};
