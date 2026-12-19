import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { getToday, TIME_ZONE } from "./date";
import { analysisSchema, type AnalyzedRecord } from "./expense-schema";

const MODEL = process.env.OPENAI_MODEL || "gpt-5.4-mini";

export async function analyzeExpense(text: string): Promise<AnalyzedRecord[]> {
  const client = new OpenAI({ timeout: 30_000, maxRetries: 1 });
  const today = getToday();
  const weekday = new Date().toLocaleDateString("zh-TW", {
    timeZone: TIME_ZONE,
    weekday: "long",
  });

  const response = await client.responses.parse({
    model: MODEL,
    instructions: [
      "你是記帳助理，從使用者的文字中擷取每一筆收入或支出。",
      `今天是 ${today}（${weekday}）。請據此換算「昨天」「上週五」等相對日期，沒提到日期就用今天。`,
      "沒提到幣別就用 TWD。一段文字有多筆消費時，分成多筆紀錄。",
      "不要猜測金額；沒有明確金額的項目不要列入，完全沒有記帳內容時 records 回傳空陣列。",
    ].join("\n"),
    input: text,
    text: { format: zodTextFormat(analysisSchema, "expense_analysis") },
  });

  if (!response.output_parsed) throw new Error("OpenAI 沒有回傳可用的分析結果");
  return response.output_parsed.records;
}
