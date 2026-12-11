import { bareNoticeResponse } from "@/lib/bareNotice";

// PP-1.3 vi (12-11): the Vietnamese TalkKim policy, same bare page as /privacy/talkkim (LOAD-PRIV-1).
export const dynamic = "force-static";

export function GET() {
  return bareNoticeResponse("aura_vi");
}
