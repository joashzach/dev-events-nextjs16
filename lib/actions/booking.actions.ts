"use server";

import { Booking } from "@/database";
import { connectDB } from "../mongodb";

interface CreateBookingInput {
  eventId: string;
  slug: string;
  email: string;
}

export const createBooking = async ({
  eventId,
  slug,
  email,
}: CreateBookingInput) => {
  try {
    await connectDB();
    await Booking.create({ eventId, slug, email });

    return { success: true as const };
  } catch (error) {
    console.error("Create booking failed:", error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return {
        success: false as const,
        error: "This email has already booked this event.",
      };
    }

    return {
      success: false as const,
      error: "Unable to save your booking. Please try again.",
    };
  }
};