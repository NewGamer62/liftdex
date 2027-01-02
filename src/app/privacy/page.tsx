import { Suspense } from "react";
import type { Metadata } from "next";
import { getSessionUserId } from "@/lib/auth/session";
import { PrivacyContent, PrivacyDeletionBody } from "@/components/PrivacyContent";

export const metadata: Metadata = {
  title: "Privacy & Data — LiftDex",
  description:
    "How LiftDex handles read-only Hevy OAuth data, encryption, opt-in public profiles, and one-click account deletion.",
};

async function AccountDeletionSection() {
  const userId = await getSessionUserId();
  return <PrivacyDeletionBody isSignedIn={Boolean(userId)} />;
}

export default function PrivacyPage() {
  return (
    <PrivacyContent
      deletionSlot={
        <Suspense
          fallback={
            <p className="text-sm font-mono text-[var(--text-muted)]">Checking session...</p>
          }
        >
          <AccountDeletionSection />
        </Suspense>
      }
    />
  );
}
