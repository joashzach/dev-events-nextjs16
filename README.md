# DevEvent

DevEvent is a web app for browsing event listings and booking a spot. Events are created through the API; an event-creation UI has not been developed yet. Event details and bookings are stored in MongoDB.

## Features

- Browse events and view event details, agendas, tags, and related events.
- Book an event with an email address.
- Prevent the same email from booking the same event more than once.
- Upload event images to Cloudinary through the events API.
- Optionally collect product analytics with PostHog.

## Tech stack

- Next.js 16 App Router, React, and TypeScript
- Tailwind CSS
- MongoDB with Mongoose
- Cloudinary image uploads
- PostHog analytics

## Requirements

- Node.js 20.9 or later
- npm
- A MongoDB database
- A Cloudinary account to create events with uploaded images

PostHog is optional.

## Get started

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create a local environment file:

   **PowerShell**

   ```powershell
   Copy-Item .env.example .env.local
   ```

   **macOS/Linux**

   ```bash
   cp .env.example .env.local
   ```

3. Set the required values in `.env.local`:

   | Variable | Required | Purpose |
   | --- | --- | --- |
   | `MONGODB_URI` | Yes | MongoDB connection string. Include the intended database name in the URI. |
   | `NEXT_PUBLIC_BASE_URL` | Yes | App origin used by server-side page requests. Use `http://localhost:3000` locally and the deployed origin in production. |
   | `CLOUDINARY_URL` | For event creation | Cloudinary URL used by the image-upload API. Use an API key with upload permissions. |
   | `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | No | Enables PostHog analytics when configured with a host. |
   | `NEXT_PUBLIC_POSTHOG_HOST` | No | PostHog API host. |
   | `NEXT_PUBLIC_POSTHOG_UI_HOST` | No | PostHog UI host. |

   Keep `.env.local` and all credentials out of version control. The Cloudinary URL has the form `cloudinary://<api_key>:<api_secret>@<cloud_name>`.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run lint` | Run ESLint. |
| `npx tsc --noEmit --incremental false` | Check TypeScript types without emitting files. |
| `npm run build` | Create a production build. |
| `npm run start` | Serve the production build; run `npm run build` first. |

## Events

The app loads events from MongoDB through the events API. `lib/constants.ts` contains reference event data, but it is **not automatically seeded** into the database. The sample dates in that file may be outdated; verify event information before publishing it.

### Events API

| Method and path | Description |
| --- | --- |
| `GET /api/events` | Return the events in the database. |
| `POST /api/events` | Create an event from `multipart/form-data`. The image is uploaded to Cloudinary. |
| `GET /api/events/[slug]` | Return one event by slug. |

The create-event request requires `title`, `description`, `overview`, `venue`, `location`, `date`, `time`, `mode`, `audience`, and `organizer`. Include a non-empty image file in the `image` field, and at least one `agenda` and `tags` value. Send repeated fields as repeated form entries.

- Use `YYYY-MM-DD` for `date`.
- Use `HH:mm` or `h:mm AM/PM` for a clock time. The schedule labels in `lib/constants.ts` are also accepted.
- The event slug is generated from the title.

There is currently no event-creation form in the UI; create events through the API.

### Bookings

The event detail page submits bookings through a server action. A booking stores the event reference, slug, and normalized email address. A unique database index allows one booking per email per event. The current flow does not send confirmation emails.

## Project structure

```text
app/
  api/events/          Event list and create API
  events/[slug]/       Event detail page
  page.tsx             Home page and event list
components/            Shared UI and booking form
database/              Mongoose event and booking models
lib/
  actions/              Server actions
  constants.ts          Reference event data
  mongodb.ts            MongoDB connection helper
public/
  icons/                UI icons
  images/               Event images
```

## Deployment checklist

- Set `MONGODB_URI` to the intended production database.
- Set `NEXT_PUBLIC_BASE_URL` to the public app origin.
- Set `CLOUDINARY_URL` if event creation and image uploads are enabled.
- Configure PostHog variables only if analytics are desired.
- Verify event dates, venues, descriptions, and image links before publishing.
