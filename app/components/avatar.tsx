import Image from "next/image";
import type { CurrentUser } from "@/lib/auth-schema";
import { CharacterSeal } from "./seal";

type Props = { user: CurrentUser; size: number };

// 有大頭照就顯示照片，沒有就用名字的第一個字當印章
export function Avatar({ user, size }: Props) {
  if (user.avatarUrl) {
    return (
      <Image
        src={user.avatarUrl}
        alt=""
        width={size}
        height={size}
        className="shrink-0 rounded-full bg-track object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return <CharacterSeal text={[...user.name][0].toUpperCase()} size={size} round />;
}
