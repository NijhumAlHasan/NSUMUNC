import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";
import GalleryClientView from "@/components/GalleryClientView";

export const instant = false;

export default async function GalleryPage() {
  await connection();
  const { gallery, settings } = await getLiveSiteContent();

  return (
    <GalleryClientView
      items={gallery}
      headerTag={settings.gallery_header_tag || "PHOTO ARCHIVE"}
      headerTitle={`${settings.gallery_header_title || "Club"} ${settings.gallery_header_accent || "Gallery"}`}
      headerSubtitle={
        settings.gallery_header_subtitle ||
        "Moments from conferences, orientation sessions, and international delegations."
      }
    />
  );
}
