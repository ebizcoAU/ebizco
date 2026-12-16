import { readFileSync } from "node:fs";
import { join } from "node:path";
import { countMarkers } from "./noticeMarkdown";

// App privacy notices (AU pre-trial, PM nexus-1c 2026-10-17). The text is Finance's, copied verbatim
// into content/privacy/<version>.md by scripts/sync-privacy.mjs; never edit those files by hand.
// The effective date and source commit come from the same sync (<version>.meta.json, taken from Finance's
// heading), so the page never has a date of its own. A new version = a new synced file + bump `version`
// here (the old files stay for the record). No effective date or any open marker = draft (banner +
// noindex + left out of the sitemap), so the page can't pass for final text.
// First live publish (Play store listing, Finance nexus-88 + PM nexus-e8, 2026-10-20): the XF-397 renamed 1.1 / 1.2
// text (Finance branch 1fe3cd6) at /privacy/talkkim + /privacy/talkpos; /privacy/aura + /privacy/maven 308 there
// (next.config.mjs), since current app builds link them. Keys 'aura' / 'maven' are internal ids. Page-level, not in
// Finance's synced body: the "was called" line, and the date = the actual publish day set by the PM (null = draft:
// banner + noindex). A "What changed from <v>" line can be hidden when <v> never went live (optional hideChangesFrom);
// none is set: PP-1.0 and BIZ-1.1 were public on 17 Oct (e93d1af), so every "What changed" line shows (Finance, LOAD-PRIV-1).
export const PUBLISH_DATE = "25 Oct 2026";

const ARCHIVE_RENAME_NOTE = "TalkKim was called AURA. Some screens in your app may still say AURA until the next update; this policy covers the app under either name.";

export const NOTICES = {
  aura: {
    name: "TalkKim",
    path: "/privacy/talkkim",
    // Finance 12-12: no rename sentence on 1.3 (the Change history records it; en and vi match). Archived 1.0-1.2 keep it.
    renameNote: null,
    version: "AU-PT-PP-1.4",
    // PP-1.4 (Finance SIGNED 12-16, EN sha 8eac772f; operator approved the vi): the group-calls text.
    // Publish day 16-12 (Finance's signed version line: "Effective: 16 December 2026"). 1.3 is archived below.
    publishDate: "16 December 2026",
    // Finance 12-11 for 1.3: "(pre-trial)" dropped from title + description; the AURA rename note stays (history).
    title: "TalkKim Privacy Policy",
    description: "How EBIZCO AUSTRALIA PTY. LTD. handles personal information in the TalkKim app.",
    altLang: "aura_vi",
  },
  // PP-1.3 vi (PM nexus-pm + Finance 12-11, Alex): Finance's own vi translation of the SAME version, synced verbatim
  // (scripts/sync-privacy.mjs --lang=vi) into content/privacy/<version>.vi.md. Same version and publish date as the
  // en: it is held as a draft until the operator has read the vi and Finance signs. Page chrome strings: lib/bareNotice.js.
  // Title + description SIGNED (Finance 12-11); no vi rename note (Finance).
  aura_vi: {
    name: "TalkKim",
    lang: "vi",
    file: "AU-PT-PP-1.4.vi",
    path: "/privacy/talkkim/vi",
    renameNote: null,
    version: "AU-PT-PP-1.4",
    publishDate: "16/12/2026", // Finance's signed vi line: "Có hiệu lực từ: 16/12/2026" (vi sha 7fcc9086)
    title: "Chính sách quyền riêng tư TalkKim",
    description: "Cách EBIZCO AUSTRALIA PTY. LTD. xử lý thông tin cá nhân trong ứng dụng TalkKim.",
    altLang: "aura",
  },
  maven: {
    name: "TalkPOS",
    path: "/privacy/talkpos",
    renameNote: "TalkPOS was called MAVEN. Some screens in your app may still say MAVEN until the next update; this notice covers the app under either name.",
    version: "AU-PT-BIZ-1.3",
    title: "TalkPOS business privacy notice (pre-trial)",
    description: "How the TalkPOS pre-trial business app handles a venue's data, and what it keeps.",
    readWith: "aura",
  },
};

// Older TalkKim versions kept online at /privacy/talkkim/<n> (PM 12-11, since accounts recorded them). ONE-LINE SWITCH:
// PM 12-11 (b), Finance agreed: set to ["1.2"] AT PUBLISH (every earlier id stays readable while any account recorded it).
// list the versions to keep online, e.g. ["1.2"]; [] = none (the route then serves only 404s). Each one shows its
// old text with the title and date it had, an "old version" banner linking the current policy, and noindex; it is
// left out of the sitemap. The date is the one the page showed while that version was current.
export const ARCHIVED = ["1.2", "1.3"];
const ARCHIVE_INFO = {
  "1.2": { publishDate: PUBLISH_DATE, title: "TalkKim Privacy Policy (pre-trial)", description: "How EBIZCO AUSTRALIA PTY. LTD. handles personal information in the TalkKim pre-trial app." },
  // 1.3 as it was live 13-15 Dec 2026 (title + description + no rename sentence, Finance 12-12): kept online while accounts recorded it.
  "1.3": { publishDate: "13 December 2026", title: "TalkKim Privacy Policy", description: "How EBIZCO AUSTRALIA PTY. LTD. handles personal information in the TalkKim app.", renameNote: null },
};
for (const v of ARCHIVED) {
  const cur = NOTICES.aura;
  if (!ARCHIVE_INFO[v]) throw new Error(`ARCHIVED ${v}: no ARCHIVE_INFO entry`);
  NOTICES[`aura@${v}`] = { name: cur.name, path: `${cur.path}/${v}`, renameNote: ARCHIVE_RENAME_NOTE, version: `AU-PT-PP-${v}`, archivedOf: "aura", ...ARCHIVE_INFO[v] };
}

export function loadNotice(app) {
  const n = NOTICES[app];
  const dir = join(process.cwd(), "content", "privacy");
  const file = n.file ?? n.version;
  let md = readFileSync(join(dir, `${file}.md`), "utf8");
  if (n.hideChangesFrom) md = md.replace(new RegExp(`^\\*What changed from ${n.hideChangesFrom.replace(".", "\\.")} [^\\n]*\\*\\n+`, "m"), "");
  const meta = JSON.parse(readFileSync(join(dir, `${file}.meta.json`), "utf8"));
  if (meta.version !== n.version) throw new Error(`${file}.meta.json names ${meta.version}`);
  const open = countMarkers(md);
  const effective = "publishDate" in n ? n.publishDate : PUBLISH_DATE;
  return { ...n, file, md, open, effective, source: meta.source, draft: open > 0 || !effective, archived: Boolean(n.archivedOf) };
}

export function noticeMetadata(app) {
  const n = loadNotice(app);
  return {
    title: n.title,
    description: n.description,
    alternates: { canonical: n.path },
    ...(n.draft || n.archived ? { robots: { index: false, follow: false } } : {}),
  };
}
