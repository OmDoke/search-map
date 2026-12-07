import type { Metadata } from "next";
import { DeleteMyData } from "./DeleteMyData";

export const metadata: Metadata = { title: "Privacy", description: "What we collect, why, and how to delete it." };

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl py-10 text-[15px] [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-[28px] [&_p]:mt-3 [&_li]:mt-1.5">
      <h1 className="font-display text-[48px] leading-none">Privacy</h1>
      <p className="text-muted">Written to follow India&apos;s Digital Personal Data Protection Act, 2023.</p>

      <h2>Viewing the map</h2>
      <p>No login, no tracking cookies, no ads. Your city choice and recent searches stay in your own browser.</p>

      <h2>Search</h2>
      <p>
        When you pick a search result we record the search text and the place you clicked, with a timestamp. Nothing else — no IP
        address, no device ID. We use this to improve search and to measure demand.
      </p>

      <h2>Community reports</h2>
      <p>
        To stop fake reports, reporting needs an email address verified with a one-time code. We store your report (place, crowd,
        weather, road, time) linked to your account. We never show your email. We don&apos;t store your location.
      </p>

      <h2>Alerts</h2>
      <p>If you set an alert we store your email, the place and your score level. Every alert email has a link that deletes it.</p>

      <h2>Your rights</h2>
      <ul className="list-disc pl-5">
        <li>See or correct your data — email us.</li>
        <li>Delete everything linked to your login with the button below.</li>
        <li>Withdraw consent at any time; the service keeps working without an account.</li>
      </ul>
      <DeleteMyData />

      <h2>Third parties</h2>
      <p>
        Hosting: Vercel. Database and login: Supabase. Map tiles are loaded from OpenFreeMap. Weather and Wikipedia data are fetched by
        our servers, never from your browser.
      </p>
    </div>
  );
}
