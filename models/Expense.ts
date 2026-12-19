import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { CATEGORIES, EXPENSE_TYPES } from "@/lib/expense-schema";

const expenseSchema = new Schema(
  {
    // 這筆帳是誰記的
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    rawText: { type: String, required: true },
    type: { type: String, enum: EXPENSE_TYPES, required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true },
    category: { type: String, enum: CATEGORIES, required: true },
    description: { type: String, required: true },
    // 存 YYYY-MM-DD 字串，避免時區換算讓日期差一天
    date: { type: String, required: true, index: true },
  },
  { timestamps: true, versionKey: false },
);

type Expense = InferSchemaType<typeof expenseSchema>;

export const ExpenseModel: Model<Expense> =
  mongoose.models.Expense ?? mongoose.model<Expense>("Expense", expenseSchema);
