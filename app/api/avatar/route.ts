import { del, put } from "@vercel/blob";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/session";
import { UserModel } from "@/models/User";

// 前端會先裁切縮小並轉成 JPEG，正常只有幾十 KB
const MAX_BYTES = 1024 * 1024;

// 看檔案開頭的位元組，不能只相信瀏覽器說的檔案類型
function isJpeg(bytes: Buffer) {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

async function deleteBlob(url: string) {
  try {
    await del(url);
  } catch (error) {
    // 只是留下一個沒人用的檔案，不影響使用者
    console.error("刪除大頭照檔案失敗", error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "請先登入" }, { status: 401 });

    if (Number(request.headers.get("content-length")) > MAX_BYTES) {
      return Response.json({ error: "照片太大了" }, { status: 413 });
    }
    const bytes = Buffer.from(await request.arrayBuffer());
    if (bytes.length > MAX_BYTES) {
      return Response.json({ error: "照片太大了" }, { status: 413 });
    }
    if (!isJpeg(bytes)) {
      return Response.json({ error: "照片格式不正確" }, { status: 400 });
    }

    // 每次都是新網址，換照片後不會看到瀏覽器快取的舊圖
    const { url } = await put(`avatars/${user.id}.jpg`, bytes, {
      access: "public",
      addRandomSuffix: true,
      contentType: "image/jpeg",
    });

    let previous;
    try {
      await connectToDatabase();
      // 回傳更新前的資料，才知道要刪掉哪張舊照片
      previous = await UserModel.findByIdAndUpdate(
        user.id,
        { avatarUrl: url },
        { returnDocument: "before" },
      ).lean();
    } catch (error) {
      await deleteBlob(url);
      throw error;
    }
    if (previous?.avatarUrl) await deleteBlob(previous.avatarUrl);

    return Response.json({ avatarUrl: url });
  } catch (error) {
    console.error("上傳大頭照失敗", error);
    return Response.json({ error: "上傳失敗，請稍後再試" }, { status: 500 });
  }
}
