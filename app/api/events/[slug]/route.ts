import { Event } from "@/database/event.model";
import { connectDB } from "@/lib/mongodb";
import { NextResponse } from "next/server";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { slug } = await params;

    if (typeof slug !== "string" || slug.trim().length === 0) {
      return NextResponse.json({ message: "Event slug is required." }, { status: 400 });
    }

    // Event slugs use lowercase alphanumeric segments separated by single hyphens.
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      return NextResponse.json(
        { message: "Event slug is invalid." },
        { status: 400 },
      );
    }

    await connectDB();
    const event = await Event.findOne({ slug }).lean().exec();

    if (!event) {
      return NextResponse.json({ message: "Event not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "Event fetched successfully.", event });
  } catch (error) {
    console.error("Event fetch failed:", error);
    return NextResponse.json(
      { message: "Failed to fetch event." },
      { status: 500 },
    );
  }
}
