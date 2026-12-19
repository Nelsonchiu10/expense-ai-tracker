import type { SavedExpense } from "@/lib/expense-schema";

type Category = SavedExpense["category"];

const PATHS: Record<Category, string> = {
  餐飲: "M3 11h18a9 9 0 0 1-6 8.5V21H9v-1.5A9 9 0 0 1 3 11zM9 7.8c0-1.6 1-1.6 1-3.3M14 7.8c0-1.6 1-1.6 1-3.3",
  交通: "M4 16.5v-4l2-5.5h12l2 5.5v4zM4 12.5h16M6.5 16.5V19M17.5 16.5V19M7.5 14.5h.01M16.5 14.5h.01",
  購物: "M5 8h14l1 12.5H4zM8.5 11V7a3.5 3.5 0 0 1 7 0v4",
  娛樂: "M7.5 7h9a5 5 0 0 1 4.9 4l.9 4.7a2.4 2.4 0 0 1-4.2 1.9L16 15.2H8l-2.1 2.4a2.4 2.4 0 0 1-4.2-1.9L2.6 11a5 5 0 0 1 4.9-4zM8 9.4v3.4M6.3 11.1h3.4M14.9 12.2h.01M17.2 10h.01",
  居家: "M3.5 11.5L12 4l8.5 7.5M6 9.5V20h12V9.5M10 20v-5.5h4V20",
  醫療: "M3.5 8h17v12h-17zM8.5 8V5h7v3M12 11v6M9 14h6",
  教育: "M12 6.5C10 5 7 4.5 3.5 4.5V18c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2V4.5C17 4.5 14 5 12 6.5zM12 6.5V20",
  薪資: "M3 6.5h18v11H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6 9.5h.01M18 14.5h.01",
  其他: "M6 3.5h12V21l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21zM9 8h6M9 12h6",
};

export function CategoryIcon({
  category,
  className = "size-6",
}: {
  category: Category;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      <path d={PATHS[category]} />
    </svg>
  );
}
