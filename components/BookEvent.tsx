'use client'

import { createBooking } from "@/lib/actions/booking.actions";
import { useState, type FormEvent } from "react";
import posthog from 'posthog-js'

interface BookEventProps {
  eventId: string;
  slug: string;
}

const BookEvent = ({ eventId, slug }: BookEventProps) => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const result = await createBooking({ eventId, slug, email });
      if (result.success) {
        setSubmitted(true);
        if (process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()) {
          posthog.capture("event_booked", { eventId, slug });
        }
      } else {
        setError(result.error);
      }
    } catch {
      setError("Unable to save your booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div id='book-event'>
        {submitted ? (
            <p className="text-sm">Thank you for signing up!</p>) : (
                <form onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor='email'>Email Address</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} id="email" required placeholder="Enter your email address"/>
                    </div>

                    <button type="submit" className="button-submit" disabled={isSubmitting}>
                      {isSubmitting ? "Submitting..." : "Submit"}
                    </button>
                    {error && <p role="alert" className="text-sm">{error}</p>}
                </form>

            )
            }
    </div>
  )
};

export default BookEvent;
