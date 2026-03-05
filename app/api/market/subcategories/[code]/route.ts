import { NextRequest, NextResponse } from "next/server";
import { getAuthToken, verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSubcategoryAnalysis } from "@/lib/api/subcategory-analysis";
import { getPrimaryHsCode } from "@/lib/sectors";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code } = await params;

  // HS kodunu query param veya kullanıcı profilinden al
  const searchParams = request.nextUrl.searchParams;
  let hsCode = searchParams.get("hs");

  if (!hsCode) {
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { hsCode: true, sector: true },
    });

    hsCode = user?.hsCode ?? null;

    if (!hsCode && user?.sector) {
      hsCode = getPrimaryHsCode(user.sector);
    }
  }

  if (!hsCode) {
    return NextResponse.json(
      {
        error: "HS kodu gerekli",
        code: "NO_HS_CODE",
        message: "Alt kategori analizi için firma profilinizi tamamlayın",
      },
      { status: 400 }
    );
  }

  try {
    const analysis = await getSubcategoryAnalysis(code, hsCode);

    if (!analysis) {
      return NextResponse.json(
        { error: "Alt kategori verisi bulunamadı", code: "NO_DATA" },
        { status: 404 }
      );
    }

    return NextResponse.json(analysis);
  } catch {
    return NextResponse.json(
      { error: "Alt kategori analizi yapılamadı" },
      { status: 500 }
    );
  }
}
