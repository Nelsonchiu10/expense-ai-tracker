import { randomInt } from "node:crypto";
import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { createCaptcha } from "@/lib/captcha";

// 以兩倍尺寸產生，在高解析度螢幕上才清楚
const WIDTH = 288;
const HEIGHT = 104;
const COLORS = ["#1a2444", "#2f4a9e", "#b3241a", "#1d6b4f"];

const between = (min: number, max: number) => randomInt(min, max + 1);
const pickColor = () => COLORS[randomInt(COLORS.length)];

export async function GET() {
  await connection();
  let code: string;
  try {
    code = await createCaptcha();
  } catch (error) {
    console.error("產生驗證碼失敗", error);
    return Response.json({ error: "產生驗證碼失敗" }, { status: 500 });
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          padding: "0 18px",
          background: "#eef1f7",
        }}
      >
        {/* 干擾線和雜點，讓程式比較難辨識 */}
        <svg
          width={WIDTH}
          height={HEIGHT}
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          {Array.from({ length: 5 }, (_, index) => (
            <path
              key={`line-${index}`}
              d={`M0 ${between(0, HEIGHT)} Q${between(60, 230)} ${between(-40, HEIGHT + 40)} ${WIDTH} ${between(0, HEIGHT)}`}
              stroke={pickColor()}
              strokeOpacity={0.4}
              strokeWidth={between(2, 4)}
              fill="none"
            />
          ))}
          {Array.from({ length: 40 }, (_, index) => (
            <circle
              key={`dot-${index}`}
              cx={between(0, WIDTH)}
              cy={between(0, HEIGHT)}
              r={between(1, 3)}
              fill={pickColor()}
              fillOpacity={0.35}
            />
          ))}
        </svg>
        {[...code].map((character, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              fontSize: between(60, 74),
              color: pickColor(),
              transform: `translateY(${between(-8, 8)}px) rotate(${between(-22, 22)}deg)`,
            }}
          >
            {character}
          </div>
        ))}
      </div>
    ),
    { width: WIDTH, height: HEIGHT, headers: { "Cache-Control": "no-store" } },
  );
}
