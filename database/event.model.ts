import "server-only";
import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";

export interface IEvent {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

type EventDocument = HydratedDocument<IEvent>;

function createSlug(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeDate(value: string): string {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value.trim());
  if (!match) {
    throw new Error("Event date must use the ISO YYYY-MM-DD format.");
  }

  const date = `${match[1]}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    throw new Error("Event date must be a valid calendar date.");
  }

  return date;
}

function normalizeTime(value: string): string {
  const scheduleLabels = new Set([
    "conference schedule",
    "daily schedule",
    "full-day event",
    "full-day conference",
  ]);
  if (scheduleLabels.has(value.trim().toLowerCase())) {
    return value.trim();
  }

  const match = /^(\d{1,2}):([0-5]\d)(?::[0-5]\d)?\s*(AM|PM)?$/i.exec(
    value.trim(),
  );
  if (!match) {
    throw new Error("Event time must use HH:mm or h:mm AM/PM format.");
  }

  let hours = Number(match[1]);
  const meridiem = match[3]?.toUpperCase();
  if (meridiem) {
    if (hours < 1 || hours > 12) {
      throw new Error("12-hour event times must use an hour from 1 to 12.");
    }
    hours = (hours % 12) + (meridiem === "PM" ? 12 : 0);
  } else if (hours > 23) {
    throw new Error("24-hour event times must use an hour from 0 to 23.");
  }

  return `${String(hours).padStart(2, "0")}:${match[2]}`;
}

const eventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      trim: true,
      default: function (this: EventDocument) {
        return createSlug(this.title);
      },
    },
    description: { type: String, required: true, trim: true },
    overview: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    mode: { type: String, required: true, trim: true, lowercase: true },
    audience: { type: String, required: true, trim: true },
    agenda: {
      type: [String],
      required: true,
      default: undefined,
      validate: {
        validator: (items: string[]) =>
          items.length > 0 && items.every((item) => item.trim().length > 0),
        message: "Agenda must contain at least one non-empty item.",
      },
    },
    organizer: { type: String, required: true, trim: true },
    tags: {
      type: [String],
      required: true,
      default: undefined,
      validate: {
        validator: (items: string[]) =>
          items.length > 0 && items.every((item) => item.trim().length > 0),
        message: "Tags must contain at least one non-empty item.",
      },
    },
  },
  { timestamps: true },
);

eventSchema.index({ slug: 1 }, { unique: true });

eventSchema.pre("save", function (this: EventDocument) {
  // Generate a slug on creation and only refresh it when the title changes.
  if (this.isNew || this.isModified("title")) {
    const slug = createSlug(this.title);
    if (!slug) {
      throw new Error("Event title must contain characters usable in a slug.");
    }
    this.slug = slug;
  }

  // Store the event's calendar date and local time in stable ISO-like formats.
  this.date = normalizeDate(this.date);
  this.time = normalizeTime(this.time);
});

export const Event =
  (mongoose.models.Event as Model<IEvent> | undefined) ??
  mongoose.model<IEvent>("Event", eventSchema);
