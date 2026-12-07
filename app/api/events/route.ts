import { connectDB } from "@/lib/mongodb";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

import { NextRequest, NextResponse } from "next/server";
import { Event } from "@/database/event.model";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const formData = await req.formData();
    const event: Record<string, string> = {};
    for (const [key, value] of formData.entries()) {
      if (typeof value === "string" && key !== "agenda" && key !== "tags") {
        event[key] = value;
      }
    }

    const agenda = formData
      .getAll("agenda")
      .filter((value): value is string => typeof value === "string")
      .map((item) => item.trim())
      .filter(Boolean);
    const tags = formData
      .getAll("tags")
      .filter((value): value is string => typeof value === "string")
      .map((item) => item.trim())
      .filter(Boolean);

    const requiredFields = [
      "title",
      "description",
      "overview",
      "venue",
      "location",
      "date",
      "time",
      "mode",
      "audience",
      "organizer",
    ] as const;
    const missingFields: string[] = requiredFields.filter(
      (field) => !event[field]?.trim(),
    );
    if (agenda.length === 0) missingFields.push("agenda");
    if (tags.length === 0) missingFields.push("tags");

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          message: "Required event fields are missing.",
          fields: missingFields,
        },
        { status: 400 },
      );
    }

    const file = formData.get("image");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { message: "A non-empty image file is required." },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadResult = await new Promise<UploadApiResponse>(
      (resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            { resource_type: "image", folder: "DevEvent" },
            (error, result) => {
              if (error) {
                return reject(
                  new Error(`Cloudinary upload failed: ${error.message}`),
                );
              }
              if (!result) {
                return reject(
                  new Error("Cloudinary returned no upload result."),
                );
              }
              return resolve(result);
            },
          )
          .end(buffer);
      },
    );

    const createdEvent = await Event.create({
      ...event,
      image: uploadResult.secure_url,
      agenda,
      tags,
    });

    return NextResponse.json(
      {
        message: "Event created successfully!",
        event: createdEvent,
      },
      { status: 201 },
    );
  } catch (e) {
    console.error("Event creation failed:", e);
    const error =
      e instanceof Error
        ? e.message
        : typeof e === "object" &&
            e !== null &&
            "message" in e &&
            typeof e.message === "string"
          ? e.message
          : "Unexpected server error.";
    return NextResponse.json(
      {
        message: "Event Creation Failed",
        error,
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    await connectDB();

    const events = await Event.find().sort({ createdAt: -1 });

    return NextResponse.json(
      { message: "Event fetched successfully", events },
      { status: 200 },
    );
  } catch (e) {
    return NextResponse.json(
      { message: "Event fetching failed", error: e },
      { status: 500 },
    );
  }
}
