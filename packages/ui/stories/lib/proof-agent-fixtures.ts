type BatchStatus = "none" | "processing" | "complete" | "error";

type SidebarSession = {
  id: string;
  title: string;
  clientCode: string;
  batchStatus: BatchStatus;
};

export const MY_SESSIONS: SidebarSession[] = [
  { id: "s1", title: "Holiday UGC round 2", clientCode: "OURA", batchStatus: "processing" },
  { id: "s2", title: "Gen3 statics for Meta", clientCode: "OURA", batchStatus: "complete" },
  { id: "s3", title: "Spring launch captions", clientCode: "ATHB", batchStatus: "none" },
  { id: "s4", title: "Founders cut review", clientCode: "LQDT", batchStatus: "error" },
];

export const TEAM_SESSIONS: SidebarSession[] = [
  { id: "s5", title: "Glow serum whitelisting", clientCode: "GLSR", batchStatus: "none" },
  { id: "s6", title: "Q1 TikTok scripts", clientCode: "NTMX", batchStatus: "none" },
  { id: "s7", title: "Retargeting cutdowns", clientCode: "OURA", batchStatus: "none" },
];

export type AssetType = "video" | "image" | "text";
export type RunStatus = "processing" | "complete" | "error" | "cancelled";
export type FindingTier = "issue" | "unsure";
export type ResultTier = FindingTier | "pass";

export type FindingField = {
  label: string;
  value: string;
  href?: string;
  kind?: "rule" | "text" | "link";
};

export type Finding = {
  id: string;
  title: string;
  tier: FindingTier;
  issueType?: string;
  narrative: string;
  uncertaintyNote?: string;
  before?: string;
  after?: string;
  timestamp?: string;
  timestampHref?: string;
  reportedReason?: string;
  fields: FindingField[];
};

export type CheckRow = {
  id: string;
  title: string;
  description?: string;
  verdict: "pass" | "unsure";
  reportedReason?: string;
};

export type CheckGroup = {
  id: string;
  label: string;
  findings: Finding[];
  checkRows: CheckRow[];
};

export type StaleWarning =
  | { type: "rules-changed" }
  | { type: "language-changed"; runLanguage: string; sessionLanguage: string };

export type ReviewRun = {
  id: string;
  durableRunId?: string;
  assetLabel: string;
  assetType: AssetType;
  /** Full text copy for text assets, rendered in AnnotatedText with inline highlights. */
  textContent?: string;
  durationSeconds?: number;
  thumbSeed?: number;
  integration?: "Google Drive";
  status: RunStatus;
  resultTier?: ResultTier;
  language: string;
  lastRun: string;
  staleWarning?: StaleWarning;
  errorMessage?: string;
  parseError?: string;
  retryable?: boolean;
  progress?: {
    elapsed: string;
    checksDone: number;
    checksRequested: number;
    share: number;
    activityLines: readonly string[];
    notice?: string;
  };
  tabs?: CheckGroup[];
};

const passRow = (id: string, title: string, description?: string): CheckRow => ({
  id,
  title,
  description,
  verdict: "pass",
});

export const HOLIDAY_VIDEO_RUN: ReviewRun = {
  id: "r1",
  durableRunId: "wf_01j9k4m8x2a7",
  assetLabel: "OURA_Holiday_UGC_v3.mp4",
  assetType: "video",
  durationSeconds: 32,
  thumbSeed: 16,
  integration: "Google Drive",
  status: "complete",
  resultTier: "issue",
  language: "English (US)",
  lastRun: "4 min ago",
  tabs: [
    {
      id: "neverSay",
      label: "Never say",
      findings: [
        {
          id: "f1",
          title: "Banned claim: “cures insomnia”",
          tier: "issue",
          issueType: "Medical claim",
          timestamp: "00:00:17",
          timestampHref: "#t=17",
          narrative:
            "The creator says the ring cures insomnia. Oura bans any wording that presents the ring as a treatment.",
          fields: [
            { label: "Banned term", value: "cures insomnia" },
            { label: "Detected text", value: "honestly this ring basically cures insomnia" },
          ],
        },
      ],
      checkRows: [],
    },
    {
      id: "typos",
      label: "Typos",
      findings: [
        {
          id: "f2",
          title: "Typo in on-screen caption",
          tier: "issue",
          timestamp: "00:00:04",
          timestampHref: "#t=4",
          before: "Track you’re sleep, not just your steps",
          after: "Track your sleep, not just your steps",
          narrative: "“you’re” should be the possessive “your”.",
          fields: [],
        },
      ],
      checkRows: [],
    },
    {
      id: "mustAppear",
      label: "Disclaimers",
      findings: [
        {
          id: "f3",
          title: "Required disclaimer not confirmed",
          tier: "unsure",
          uncertaintyNote:
            "This is about the whole video, which checking single moments cannot prove.",
          narrative:
            "The disclaimer was not found on screen or in captions. It may be spoken under the music; listen to the last five seconds.",
          fields: [{ label: "Required text", value: "Oura Ring is not a medical device." }],
        },
      ],
      checkRows: [],
    },
    {
      id: "customRule",
      label: "Custom rules",
      findings: [
        {
          id: "f4",
          title: "Wordmark on screen for under 2 seconds",
          tier: "unsure",
          timestamp: "00:00:28",
          timestampHref: "#t=28",
          uncertaintyNote: "A second, closer look at this moment did not confirm it.",
          narrative: "The end card shows the wordmark for about 1.5 seconds before the cut.",
          fields: [
            {
              kind: "rule",
              label: "Custom rule",
              value:
                "The Oura wordmark must stay on screen for at least 2 seconds in the final frame, centred, on a plain background with clear contrast against any platform UI chrome.",
            },
          ],
        },
      ],
      checkRows: [],
    },
    {
      id: "video_quality",
      label: "Video quality",
      findings: [],
      checkRows: [passRow("vq", "Video quality", "1080×1920, steady exposure, no dropped frames.")],
    },
    {
      id: "audio_quality",
      label: "Audio quality",
      findings: [],
      checkRows: [passRow("aq", "Audio quality", "Voice is clear over the music bed.")],
    },
  ],
};

export const SINGLE_FINDING_IMAGE_RUN: ReviewRun = {
  id: "r-single",
  durableRunId: "wf_01j9k5p2c9m1",
  assetLabel: "OURA_Meta_Static_SleepScore_1080x1350.png",
  assetType: "image",
  thumbSeed: 34,
  status: "complete",
  resultTier: "issue",
  language: "English (US)",
  lastRun: "18 min ago",
  tabs: [
    {
      id: "sayThis",
      label: "Say this (instead of)",
      findings: [
        {
          id: "sf1",
          title: "Use “Oura Ring 4” instead of “Oura 4”",
          tier: "issue",
          before: "Meet Oura 4, our thinnest ring yet",
          after: "Meet Oura Ring 4, our thinnest ring yet",
          narrative:
            "Headline copy drops “Ring” from the product name. Always write out the full product name on first mention.",
          fields: [{ label: "Preferred term", value: "Oura Ring 4" }],
        },
      ],
      checkRows: [],
    },
    {
      id: "typos",
      label: "Typos",
      findings: [],
      checkRows: [passRow("ty", "Typos", "No issues were found.")],
    },
    {
      id: "neverSay",
      label: "Never say",
      findings: [],
      checkRows: [passRow("ns", "Never say", "None of the 14 banned phrases came up.")],
    },
    {
      id: "mustAppear",
      label: "Disclaimers",
      findings: [],
      checkRows: [
        passRow(
          "ma",
          "Disclaimers",
          "“Oura Ring is not a medical device.” is visible in the footer.",
        ),
      ],
    },
  ],
};

export const UNSURE_ONLY_TEXT_RUN: ReviewRun = {
  id: "r-unsure-text",
  durableRunId: "wf_01j9k6q7d2n4",
  assetLabel: "Holiday paid social caption copy (Meta + TikTok)",
  assetType: "text",
  textContent: `Meet the ring that keeps up with every part of your day.

0ura Membership unlocks daily readiness, sleep stages, and personalized trends straight from your finger — without a buzzing screen on your wrist.

After wearing it every night for a month, it's honestly become my favourite everyday sleep and recovery tool. Lightweight titanium, up to 8 days of battery life, and effortless charging while you shower.

Give the gift of better mornings this holiday season. Shop Oura Ring 4 in six finishes at ouraring.com.

Oura Ring is not a medical device and is not intended to diagnose, treat, cure, or prevent any medical condition.`,
  status: "complete",
  resultTier: "unsure",
  language: "English - Global",
  lastRun: "27 min ago",
  tabs: [
    {
      id: "typos",
      label: "Typos",
      findings: [
        {
          id: "ut1",
          title: "Possible look-alike letter in “Oura”",
          tier: "unsure",
          uncertaintyNote:
            "Some letters look the same in this font, such as I and l or 0 and O, so this may be a misreading rather than a typo.",
          before: "0ura Membership unlocks daily readiness",
          after: "Oura Membership unlocks daily readiness",
          narrative: "The first character appears to be a zero rather than a capital letter O.",
          fields: [],
        },
      ],
      checkRows: [],
    },
    {
      id: "neverSay",
      label: "Never say",
      findings: [
        {
          id: "ut2",
          title: "Phrase previously dismissed: “recovery tool”",
          tier: "unsure",
          uncertaintyNote:
            "A reviewer dismissed this same wording for this client before because the rule did not apply.",
          narrative:
            "“recovery tool” is close to medical-device phrasing, though a reviewer approved it in lifestyle context last month.",
          reportedReason: "Rule doesn't apply here",
          fields: [
            { label: "Banned term", value: "medical recovery device" },
            { label: "Detected text", value: "my favourite everyday sleep and recovery tool" },
          ],
        },
      ],
      checkRows: [],
    },
    {
      id: "mustAppear",
      label: "Disclaimers",
      findings: [],
      checkRows: [
        passRow("ma", "Disclaimers", "Required disclaimer is present in the closing line."),
      ],
    },
    {
      id: "customRule",
      label: "Custom rules",
      findings: [],
      checkRows: [passRow("cr", "Custom rules", "All 3 brand voice rules are met.")],
    },
  ],
};

export const STALE_RULES_RUN: ReviewRun = {
  ...HOLIDAY_VIDEO_RUN,
  id: "r-stale-rules",
  lastRun: "3 days ago",
  staleWarning: { type: "rules-changed" },
};

export const STALE_LANGUAGE_RUN: ReviewRun = {
  ...HOLIDAY_VIDEO_RUN,
  id: "r-stale-lang",
  language: "French (Canada)",
  lastRun: "2 days ago",
  staleWarning: {
    type: "language-changed",
    runLanguage: "French (Canada)",
    sessionLanguage: "English (US)",
  },
};

export const CLIENT = {
  name: "Oura",
  code: "OURA",
  updated: "3 min ago",
};

export const CLIENT_LANGUAGES = [
  { id: "en-us", label: "English (US)", isDefault: true },
  { id: "fr-ca", label: "French (Canada)", isDefault: false },
  { id: "de", label: "German", isDefault: false },
];

export const PRODUCTS = ["Oura Ring 4", "Oura Ring Gen3", "Oura Membership"];

export const REVIEW_PHASES = [
  { id: "starting", label: "Preparing the video" },
  { id: "observing", label: "Listing brands, captions and spoken words" },
  { id: "reviewing", label: "Reviewing the video against your checks" },
  { id: "verifying", label: "Double-checking visual findings" },
  { id: "finishing", label: "Writing up results" },
] as const;

export const ON_SCREEN_TEXT = [
  { at: "00:00:04", text: "Track you’re sleep, not just your steps" },
  { at: "00:00:12", text: "Oura Ring 4" },
  { at: "00:00:27", text: "ŌURA" },
];

export const SPOKEN_LINES = [
  { at: "00:00:09", text: "I wore it every night for a month." },
  { at: "00:00:17", text: "Honestly this ring basically cures insomnia." },
];

export const DISCLAIMER_REASONING = `The brief requires "Oura Ring is not a medical device." on screen or in the captions.
None of the three on-screen lines and neither spoken line contains it.
The last five seconds have a music bed under the voice, so a spoken disclaimer could be masked.
Not finding it is not proof it is missing: call it unsure and point the reviewer to the end of the video.`;

export const STAGED_ASSETS = [
  { id: "a1", name: "OURA_Holiday_UGC_v4.mp4", type: "video" },
  { id: "a2", name: "OURA_Sleep_Score_hook_final_cut.mov", type: "video" },
  { id: "a3", name: "Holiday caption copy", type: "text" },
] as const;

export const RUNNING_VIDEO_RUN = {
  id: "r-running",
  assetLabel: "OURA_Holiday_UGC_v4.mp4",
  language: "English (US)",
  elapsed: "0:48",
  checksDone: 3,
  checksRequested: 6,
  thumbSeed: 9,
  activityLines: [
    "Looking for the disclaimer “Oura Ring is not a medical device.”",
    "Checking the rule “Wordmark on the end card”",
    "Listening for silence, clipping and loudness problems",
    "Checking the rules in “Oura brand voice guidelines 2026”",
  ],
} as const;

export const RUNNING_PROGRESS_SHARE =
  0.28 + 0.72 * (RUNNING_VIDEO_RUN.checksDone / RUNNING_VIDEO_RUN.checksRequested);

export const RUNNING_RETRY_RUN: ReviewRun = {
  id: "r-running-retry",
  durableRunId: "wf_01j9kb22e4f1",
  assetLabel: "OURA_Winter_Hook_Extended_v6.mp4",
  assetType: "video",
  thumbSeed: 12,
  status: "processing",
  language: "English (US)",
  lastRun: "running for 1:24",
  progress: {
    elapsed: "1:24",
    checksDone: 2,
    checksRequested: 6,
    share: 0.28 + 0.72 * (2 / 6),
    activityLines: RUNNING_VIDEO_RUN.activityLines,
    notice: "The model is busy, trying again (attempt 2)",
  },
};

export const PASSED_VIDEO_RUN = {
  id: "r-pass",
  durableRunId: "wf_01j9k1a2b3c4",
  assetLabel: "OURA_Sleep_Score_hook_final_cut.mov",
  language: "English (US)",
  lastRun: "Yesterday",
  thumbSeed: 21,
  checks: [
    {
      id: "typos",
      title: "Typos",
      description: "Captions and on-screen text match the voice-over.",
    },
    { id: "neverSay", title: "Never say", description: "None of the 14 banned phrases came up." },
    {
      id: "mustAppear",
      title: "Disclaimers",
      description: "“Oura Ring is not a medical device.” is on screen from 0:24.",
    },
    { id: "customRule", title: "Custom rules", description: "All 3 rules are met." },
    { id: "video_quality", title: "Video quality", description: "1080×1920, steady exposure." },
    { id: "audio_quality", title: "Audio quality", description: "Voice is clear over the music." },
  ],
} as const;

export const FAILED_VIDEO_RUN = {
  id: "r-fail-decode",
  durableRunId: "wf_01j9k7z9m0n2",
  assetLabel: "LQDT_Founders_cut_v2.mov",
  language: "English (US)",
  lastRun: "12 min ago",
  failedPhase: "observing",
  errorMessage:
    "This file couldn't be read. It may be corrupted or in an unsupported format — try re-uploading it.",
} as const;

export const ERROR_RUN_VARIANTS: readonly ReviewRun[] = [
  {
    id: "err-decode",
    durableRunId: "wf_01j9k7z9m0n2",
    assetLabel: "LQDT_Founders_cut_v2.mov",
    assetType: "video",
    status: "error",
    language: "English (US)",
    lastRun: "12 min ago",
    retryable: false,
    errorMessage:
      "This file couldn't be read. It may be corrupted or in an unsupported format — try re-uploading it.",
  },
  {
    id: "err-timeout",
    durableRunId: "wf_01j9k7y1p4q8",
    assetLabel: "OURA_Longform_Testimonial_3min.mp4",
    assetType: "video",
    thumbSeed: 28,
    status: "error",
    language: "English (US)",
    lastRun: "22 min ago",
    retryable: true,
    errorMessage: "The analysis timed out. Try rerunning it.",
  },
  {
    id: "err-demand",
    durableRunId: "wf_01j9k7x3r5s1",
    assetLabel: "OURA_Meta_Carousel_Card2.png",
    assetType: "image",
    thumbSeed: 31,
    status: "error",
    language: "English (US)",
    lastRun: "30 min ago",
    retryable: true,
    errorMessage: "Analysis is temporarily unavailable due to high demand. Try again shortly.",
  },
  {
    id: "err-access",
    durableRunId: "wf_01j9k7w5t6u2",
    assetLabel: "Drive_Shared_Folder_Cut_v5.mp4",
    assetType: "video",
    integration: "Google Drive",
    status: "error",
    language: "English (US)",
    lastRun: "1h ago",
    retryable: false,
    errorMessage:
      "We couldn't access this asset. Try re-uploading it, or contact support if this continues.",
  },
  {
    id: "err-missing",
    durableRunId: "wf_01j9k7v7v7w3",
    assetLabel: "Deleted_Draft_Reel.mp4",
    assetType: "video",
    status: "error",
    language: "English (US)",
    lastRun: "2h ago",
    retryable: false,
    errorMessage: "This asset is no longer available. Try re-uploading it.",
  },
  {
    id: "err-fallback",
    durableRunId: "wf_01j9k7u9x8y4",
    assetLabel: "OURA_Ad_Copy_Variant_B",
    assetType: "text",
    status: "error",
    language: "English (US)",
    lastRun: "3h ago",
    retryable: true,
    errorMessage: "Something went wrong while analyzing this asset. Try rerunning it.",
  },
  {
    id: "err-parse",
    durableRunId: "wf_01j9k7t0z9a5",
    assetLabel: "OURA_Endcard_Cut_v1.mp4",
    assetType: "video",
    thumbSeed: 19,
    status: "complete",
    language: "English (US)",
    lastRun: "4h ago",
    retryable: true,
    parseError: "The check result could not be displayed because its format was unexpected.",
  },
];

export const CANCELLED_VIDEO_RUN: ReviewRun = {
  id: "r-cancelled",
  durableRunId: "wf_01j9k7s2b0c6",
  assetLabel: "OURA_Holiday_Draft_v1.mp4",
  assetType: "video",
  thumbSeed: 14,
  status: "cancelled",
  language: "English (US)",
  lastRun: "19 min ago",
};

export {
  CUSTOM_RULES_LONG_RUN,
  TEN_PLUS_TEN_STRESS_RUN,
  THIRTY_PLUS_FINDINGS_RUN,
} from "./proof-scale-fixtures";
