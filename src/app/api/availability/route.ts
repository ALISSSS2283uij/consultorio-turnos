import { NextRequest, NextResponse } from "next/server";
import { availabilityQuerySchema } from "@/lib/validations/appointment";
import { getAvailableSlots } from "@/lib/availability";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const parsed = availabilityQuerySchema.safeParse({
    serviceId: searchParams.get("serviceId"),
    date: searchParams.get("date"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_params", details: parsed.error.flatten() }, { status: 400 });
  }

  const slots = await getAvailableSlots(parsed.data.serviceId, parsed.data.date);
  if (slots === null) {
    return NextResponse.json({ error: "service_not_found" }, { status: 404 });
  }

  return NextResponse.json({ slots });
}
