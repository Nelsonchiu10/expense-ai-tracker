// 記帳人的印章
export function NameSeal({ name }: { name: string }) {
  return (
    <span className="name-seal inline-block max-w-28 -rotate-2 truncate rounded-[3px] border-[1.5px] border-seal px-1.5 font-hand text-xs leading-[1.15rem] font-bold tracking-wider text-seal">
      {name}
    </span>
  );
}

// 單一個字的印章；預設方形，大頭照用圓形
export function CharacterSeal({
  text,
  size,
  round = false,
  className = "",
}: {
  text: string;
  size: number;
  round?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.6 }}
      className={`grid shrink-0 place-items-center bg-seal-fill font-hand leading-none font-bold text-white ${
        round ? "rounded-full" : "rounded-[22%]"
      } ${className}`}
    >
      {text}
    </span>
  );
}
