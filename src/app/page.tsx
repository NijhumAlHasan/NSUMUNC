import { connection } from "next/server";
import { getLiveSiteContent } from "@/lib/cloud-sync";
import HomeNsuMunClient from "@/components/HomeNsuMunClient";

export const instant = false;

export default async function Home() {
  await connection();
  const { settings, team, announcements } = await getLiveSiteContent();

  let heroButtons: { label: string; href: string }[] = [];
  try {
    if (settings.hero_buttons_json) {
      heroButtons = JSON.parse(settings.hero_buttons_json);
    }
  } catch {
    heroButtons = [];
  }

  const executiveMembers = team.filter((m) => m.body_type === "executive" || !m.body_type);

  return (
    <HomeNsuMunClient
      settings={settings}
      heroButtons={heroButtons}
      executiveMembers={executiveMembers}
      announcements={announcements}
    />
  );
}
