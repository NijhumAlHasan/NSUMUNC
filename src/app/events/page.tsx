import { connection } from "next/server";
import { getSiteContent } from "@/lib/db";
import EventsClientView from "@/components/EventsClientView";

export const instant = false;

export default async function EventsPage() {
  await connection();
  const { events, settings } = getSiteContent();

  return (
    <EventsClientView
      events={events}
      headerTag={settings.events_header_tag || "CONFERENCES & WORKSHOPS"}
      headerTitle={`${settings.events_header_title || "Our"} ${settings.events_header_accent || "Events"}`}
      headerSubtitle={
        settings.events_header_subtitle ||
        "Flagship conferences, intra-university simulations, and delegate workshops organized by NSUMUNC."
      }
    />
  );
}
