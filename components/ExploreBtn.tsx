'use client';

import Image from "next/image";
import posthog from "posthog-js";

const ExploreBtn = () => {
  return (
    <a id="explore-btn" href="#events" className="mt-7 mx-auto" onClick={() => {
      if (process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()) {
        posthog.capture('explore_events_clicked');
      }}}>
      Explore Events
      <Image src="/icons/arrow-down.svg" alt="" width={25} height={24} />
    </a>
  )
}

export default ExploreBtn