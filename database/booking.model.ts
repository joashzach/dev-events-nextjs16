import "server-only";
import mongoose, {
  Schema,
  Types,
  type HydratedDocument,
  type Model,
} from "mongoose";
import { Event } from "./event.model";

interface Booking {
  eventId: Types.ObjectId;
  slug: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

type BookingDocument = HydratedDocument<Booking>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const bookingSchema = new Schema<Booking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [emailPattern, "Please provide a valid email address."],
    },
  },
  { timestamps: true },
);

bookingSchema.index({ eventId: 1 });
bookingSchema.index({ eventId: 1, email: 1 }, { unique: true });

bookingSchema.pre("save", async function (this: BookingDocument) {
  // Ensure the slug and event reference identify the same event.
  const eventExists = await Event.exists({
    _id: this.eventId,
    slug: this.slug,
  });
  if (!eventExists) {
    throw new Error("Cannot create a booking for a missing or mismatched event.");
  }
});

export const Booking =
  (mongoose.models.Booking as Model<Booking> | undefined) ??
  mongoose.model<Booking>("Booking", bookingSchema);
