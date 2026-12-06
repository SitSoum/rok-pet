// (public)/posts/[id]/poster/page.tsx
import { formatPhone } from "@rokpet/core/accounts/phone";
import { getPostDetail } from "@rokpet/core/posts/post.service";
import { appUrl } from "@rokpet/core/shared/viewer";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import QRCode from "qrcode";
import { MobilePage } from "@/components/layout/MobilePage";
import { TopBar } from "@/components/layout/TopBar";
import { getViewer } from "@/lib/viewer";
import { PosterSheet } from "./components/PosterSheet";

// Poster with a QR code to the post (deck page 10, screen 1). Printed or saved as PDF by the browser,
// so Khmer text prints correctly.
export default async function PosterPage({ params }: PageProps<"/posts/[id]/poster">) {
  const { id } = await params;
  const viewer = await getViewer();
  const post = await getPostDetail(id, viewer).catch(() => notFound());
  const t = await getTranslations("poster");
  const qrSvg = await QRCode.toString(appUrl(`/posts/${id}`), { type: "svg", margin: 0, errorCorrectionLevel: "M" });

  // Only the owner, with a checked number, can put a phone number on the poster
  const phone = post.isOwner && viewer?.phoneVerified && viewer.phoneNumber ? formatPhone(viewer.phoneNumber) : null;

  return (
    <MobilePage width="detail" className="print:bg-white">
      {/* HEADER */}
      <TopBar title={t("title")} backHref={`/posts/${id}`} className="print:hidden" />

      {/* POSTER */}
      <PosterSheet post={post} qrSvg={qrSvg} phone={phone} />
    </MobilePage>
  );
}
