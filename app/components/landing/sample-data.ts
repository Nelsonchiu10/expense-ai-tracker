import type { SavedExpense } from "@/lib/expense-schema";

type Line = Pick<
  SavedExpense,
  "type" | "amount" | "currency" | "category" | "description" | "userName"
>;

function line(
  category: Line["category"],
  description: string,
  amount: number,
  userName: string,
  type: Line["type"] = "expense",
): Line {
  return { category, description, amount, userName, type, currency: "TWD" };
}

export const COPIES = [
  line("居家", "衛生紙和洗衣精", 438, "小美"),
  line("交通", "高鐵票", 1490, "阿華"),
  line("餐飲", "巷口早餐店", 95, "小明"),
];

export const SAMPLE_MONTH: SavedExpense[] = [
  line("居家", "", 12438, ""),
  line("餐飲", "", 8260, ""),
  line("交通", "", 3120, ""),
  line("購物", "", 2780, ""),
  line("娛樂", "", 1290, ""),
].map((item) => ({
  ...item,
  _id: item.category,
  date: "",
  rawText: "",
  createdAt: "",
  updatedAt: "",
}));

export const DEMOS = [
  {
    label: "吃飯搭車",
    text: "昨天午餐牛肉麵 150，搭計程車 230",
    lines: [
      { ...line("餐飲", "午餐牛肉麵", 150, "小明"), note: "昨天" },
      { ...line("交通", "搭計程車", 230, "小明"), note: "昨天" },
    ],
  },
  {
    label: "發薪日",
    text: "今天領薪水五萬，晚上聚餐 1200",
    lines: [
      { ...line("薪資", "領薪水", 50000, "阿華", "income"), note: "今天" },
      { ...line("餐飲", "晚上聚餐", 1200, "阿華"), note: "今天" },
    ],
  },
  {
    label: "週末逛街",
    text: "買外套 1280，看電影 640",
    lines: [
      { ...line("購物", "買外套", 1280, "小美"), note: "今天" },
      { ...line("娛樂", "看電影", 640, "小美"), note: "今天" },
    ],
  },
];
