import { NextResponse } from "next/server";
import { getWeatherForecast } from "@/lib/api/open-meteo";
import { cached, TTL } from "@/lib/cache";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  const data = await cached(`weather:${code}`, TTL.SHORT, () =>
    getWeatherForecast(code)
  );

  if (!data) {
    return NextResponse.json(
      { error: "Hava durumu verisi alınamadı" },
      { status: 404 }
    );
  }

  return NextResponse.json(data);
}
