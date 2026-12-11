import { bareNoticeResponse } from "@/lib/bareNotice";
import { ARCHIVED } from "@/lib/privacyNotices";

// Older TalkKim policy versions at /privacy/talkkim/<n> (PM 12-11). Which ones: ARCHIVED in lib/privacyNotices.js
// (the one-line switch). Anything else under /privacy/talkkim/ is a 404; /privacy/talkkim/vi is its own route.
export const dynamicParams = false;

export function generateStaticParams() {
  return ARCHIVED.map((v) => ({ v }));
}

export async function GET(request, { params }) {
  const { v } = await params;
  return bareNoticeResponse(`aura@${v}`);
}
