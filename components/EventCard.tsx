'use client';

import Link from "next/link";
import Image from "next/image";
import posthog from "posthog-js";

interface Props {
  title: string;
  image: string;
  slug: string;
  location: string,
  date: string,
  time: string,
}

const EventCard = ({ title, image, slug, location, date, time }: Props) => {
  return (
    <Link
      href={`/events/${slug}`}
      id="event-card"
      onClick={() => {
        if (process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()) {
          posthog.capture('event_card_clicked', { event_slug: slug });
        }
      }}
    >
      <Image src={image} alt={title} width={410} height={300} className="poster"/>

      <div className="flex flex-row items-center gap-2">
        <Image
          src="/icons/pin.svg"
          alt="location"
          width={16}
          height={18}
          style={{ height: "auto" }}
        />
        <p>{location}</p>
      </div>

      <p className="title"> {title} </p>

      <div className="datetime">
          <div>
            <Image
              src="/icons/calendar.svg"
              alt="date"
              width={18}
              height={18}
              style={{ height: "auto" }}
            />
            <p>{date}</p>
          </div>
          <div>
            <Image
              src="/icons/clock.svg"
              alt="time"
              width={16}
              height={16}
              style={{ height: "auto" }}
            />
            <p>{time}</p>
          </div>
      </div>
    </Link>
  );
};

export default EventCard;
