"use server";

import { Event } from "@/database";
import { connectDB } from "../mongodb";

export const getSimilarEventsBySlug = async (slug: string) => {
  await connectDB();

  const event = await Event.findOne({ slug }).exec();
  if (!event) {
    return [];
  }

  return Event.find({
    _id: { $ne: event._id },
    tags: { $in: event.tags },
  }).exec();
};