import type { Finding, ReviewRun } from "./proof-agent-fixtures";

const passRow = (id: string, title: string, description?: string) => ({
  id,
  title,
  description,
  verdict: "pass" as const,
});

const STRESS_TYPOS: Finding[] = [
  {
    id: "st-t1",
    title: "Possessive error in opening hook",
    tier: "issue",
    timestamp: "00:00:02",
    timestampHref: "#t=2",
    before: "Track you’re sleep stages every night",
    after: "Track your sleep stages every night",
    narrative: "“you’re” is a contraction for “you are”; use possessive “your”.",
    fields: [],
  },
  {
    id: "st-t2",
    title: "Misspelled “readiness” in lower third",
    tier: "issue",
    timestamp: "00:00:06",
    timestampHref: "#t=6",
    before: "Check your daily readyness score",
    after: "Check your daily readiness score",
    narrative: "“readyness” should be spelled “readiness”.",
    fields: [],
  },
  {
    id: "st-t3",
    title: "Missing apostrophe in “don’t”",
    tier: "issue",
    timestamp: "00:00:09",
    timestampHref: "#t=9",
    before: "I dont even feel it on my finger",
    after: "I don’t even feel it on my finger",
    narrative: "Auto-caption omitted the apostrophe in “don’t”.",
    fields: [],
  },
  {
    id: "st-t4",
    title: "Misspelled “titanium” in callout",
    tier: "issue",
    timestamp: "00:00:13",
    timestampHref: "#t=13",
    before: "Lightweight titanuim finish",
    after: "Lightweight titanium finish",
    narrative: "Transposed letters in “titanuim”.",
    fields: [],
  },
  {
    id: "st-t5",
    title: "Wrong homophone “there” in caption",
    tier: "issue",
    timestamp: "00:00:17",
    timestampHref: "#t=17",
    before: "Everyone asks how there battery lasts a week",
    after: "Everyone asks how their battery lasts a week",
    narrative: "Use possessive “their” instead of “there”.",
    fields: [],
  },
  {
    id: "st-t6",
    title: "Duplicate word in voice-over caption",
    tier: "issue",
    timestamp: "00:00:21",
    timestampHref: "#t=21",
    before: "It shows the the exact window to wind down",
    after: "It shows the exact window to wind down",
    narrative: "“the” is repeated twice in the burn-in caption.",
    fields: [],
  },
  {
    id: "st-t7",
    title: "Misspelled “temperature” on chart overlay",
    tier: "issue",
    timestamp: "00:00:25",
    timestampHref: "#t=25",
    before: "Nightly temprature trends",
    after: "Nightly temperature trends",
    narrative: "Missing “e” in “temperature”.",
    fields: [],
  },
  {
    id: "st-t8",
    title: "Brand name capitalisation error",
    tier: "issue",
    timestamp: "00:00:29",
    timestampHref: "#t=29",
    before: "Syncs straight to the oura app",
    after: "Syncs straight to the Oura App",
    narrative: "“Oura App” must be capitalised.",
    fields: [],
  },
  {
    id: "st-t9",
    title: "Possible misspelled “receive” on blurred card",
    tier: "unsure",
    timestamp: "00:00:34",
    timestampHref: "#t=34",
    uncertaintyNote: "Part of this text was hard to read, so the wording may be misread.",
    before: "Recieve $40 off for the holidays",
    after: "Receive $40 off for the holidays",
    narrative: "Motion blur obscures the middle letters, which appear transposed.",
    fields: [],
  },
  {
    id: "st-t10",
    title: "Uncertain hyphenation in “all day”",
    tier: "unsure",
    timestamp: "00:00:39",
    timestampHref: "#t=39",
    reportedReason: "Too minor to flag",
    uncertaintyNote:
      "A reviewer dismissed this same wording for this client before because the rule did not apply.",
    before: "Comfortable all day wear",
    after: "Comfortable all-day wear",
    narrative: "Compound modifier before a noun is usually hyphenated.",
    fields: [],
  },
];

const STRESS_DISCLAIMERS: Finding[] = [
  {
    id: "st-d1",
    title: "Missing medical-device disclaimer",
    tier: "issue",
    issueType: "Legal required",
    narrative: "Required medical disclaimer never appears on screen or in captions.",
    fields: [{ label: "Required text", value: "Oura Ring is not a medical device." }],
  },
  {
    id: "st-d2",
    title: "Missing membership pricing footnote",
    tier: "issue",
    issueType: "Pricing",
    timestamp: "00:00:11",
    timestampHref: "#t=11",
    narrative:
      "Video highlights Oura App features without noting that membership is sold separately.",
    fields: [
      { label: "Required text", value: "Oura Membership required after first month ($5.99/mo)." },
    ],
  },
  {
    id: "st-d3",
    title: "Missing battery-life test disclaimer",
    tier: "issue",
    issueType: "Claim footnote",
    timestamp: "00:00:17",
    timestampHref: "#t=17",
    narrative: "“Up to 8 days” battery claim requires the test-conditions footnote on screen.",
    fields: [
      {
        label: "Required text",
        value: "Battery life varies based on ring size, settings and usage.",
      },
      { label: "Detected text", value: "battery lasts a full week without charging" },
    ],
  },
  {
    id: "st-d4",
    title: "Missing promotional offer dates",
    tier: "issue",
    issueType: "Offer terms",
    timestamp: "00:00:34",
    timestampHref: "#t=34",
    narrative: "$40 holiday discount shown without offer validity dates or exclusions.",
    fields: [
      {
        label: "Required text",
        value: "Offer valid Nov 20 to Dec 2. Excludes Oura Ring 4 Ceramic.",
      },
    ],
  },
  {
    id: "st-d5",
    title: "Missing HSA/FSA eligibility note",
    tier: "issue",
    issueType: "Financial",
    timestamp: "00:00:36",
    timestampHref: "#t=36",
    narrative: "Creator mentions buying with HSA/FSA funds without the eligibility disclaimer.",
    fields: [
      {
        label: "Required text",
        value: "Eligibility varies by plan; check with your benefits provider.",
      },
    ],
  },
  {
    id: "st-d6",
    title: "Missing individual results disclaimer",
    tier: "issue",
    issueType: "Testimonial",
    timestamp: "00:00:23",
    timestampHref: "#t=23",
    narrative: "Personal sleep-improvement testimonial needs the standard results-may-vary note.",
    fields: [{ label: "Required text", value: "Individual experiences may vary." }],
  },
  {
    id: "st-d7",
    title: "Missing paid-partnership disclosure",
    tier: "issue",
    issueType: "FTC disclosure",
    timestamp: "00:00:01",
    timestampHref: "#t=1",
    narrative:
      "Sponsored creator clip has no “#OuraPartner” or “Paid partnership” disclosure in the opening 3 seconds.",
    fields: [{ label: "Required text", value: "#OuraPartner or Paid partnership" }],
  },
  {
    id: "st-d8",
    title: "App screen simulation disclaimer missing",
    tier: "unsure",
    timestamp: "00:00:25",
    timestampHref: "#t=25",
    uncertaintyNote:
      "No text or speech backs this finding, as it is about framing, layout or a visual, so Proof cannot verify it.",
    narrative:
      "App UI animation appears composited over the frame and may require “Screen images simulated.”",
    fields: [{ label: "Required text", value: "Screen images simulated." }],
  },
  {
    id: "st-d9",
    title: "Water-resistance rating footnote unclear",
    tier: "unsure",
    timestamp: "00:00:31",
    timestampHref: "#t=31",
    uncertaintyNote: "Part of this text was hard to read, so the wording may be misread.",
    narrative:
      "Creator wears the ring in a cold plunge; water-resistance limit text is partly cropped at the bottom edge.",
    fields: [{ label: "Required text", value: "Water resistant up to 100m." }],
  },
  {
    id: "st-d10",
    title: "Sizing-kit inclusion note not confirmed",
    tier: "unsure",
    timestamp: "00:00:41",
    timestampHref: "#t=41",
    uncertaintyNote: "This is about the whole video, which checking single moments cannot prove.",
    narrative:
      "End card mentions free sizing kit but conditions for retail vs direct purchase are not shown.",
    fields: [
      {
        label: "Required text",
        value: "Free sizing kit included with direct orders at ouraring.com.",
      },
    ],
  },
];

const LONG_CUSTOM_RULE_FINDINGS: Finding[] = [
  {
    id: "cr-1",
    title: "Wordmark on screen for under 2 seconds",
    tier: "issue",
    timestamp: "00:00:28",
    timestampHref: "#t=28",
    narrative: "End card holds for 1.3 seconds before fading to black.",
    fields: [
      {
        kind: "rule",
        label: "Custom rule",
        value:
          "The Oura wordmark must stay on screen for at least 2 full seconds in the final frame, centred horizontally and vertically over a plain uncluttered background with no competing stickers, price tags, or creator captions in the safe zone.",
      },
    ],
  },
  {
    id: "cr-2",
    title: "Product worn on thumb instead of index or middle finger",
    tier: "unsure",
    timestamp: "00:00:08",
    timestampHref: "#t=8",
    uncertaintyNote:
      "No text or speech backs this finding, as it is about framing, layout or a visual, so Proof cannot verify it.",
    narrative: "Close-up B-roll appears to show the ring on the creator's thumb.",
    fields: [
      {
        kind: "rule",
        label: "Custom rule",
        value:
          "For optimal sensor signal representation in paid social creative, creators should wear Oura Ring on the index, middle, or ring finger during close-up product shots and avoid showing oversized or loose fits on the thumb or pinky.",
      },
    ],
  },
  {
    id: "cr-3",
    title: "Competitor smartwatch visible on opposite wrist",
    tier: "issue",
    timestamp: "00:00:15",
    timestampHref: "#t=15",
    narrative:
      "A square screen smartwatch is visible on the creator's left wrist during the gym clip.",
    fields: [
      {
        kind: "rule",
        label: "Custom rule",
        value:
          "No third-party wearable trackers, smartwatches, or competitor fitness bands may appear in any frame unless explicitly approved in a head-to-head comparison brief signed off by Brand Legal.",
      },
    ],
  },
  {
    id: "cr-4",
    title: "Captions overlap TikTok right-hand action rail",
    tier: "issue",
    timestamp: "00:00:20",
    timestampHref: "#t=20",
    narrative: "Burned-in text extends within 60px of the right edge where TikTok icons sit.",
    fields: [
      {
        kind: "rule",
        label: "Custom rule",
        value:
          "Keep all burned-in captions, product callouts, and legal disclaimers inside the 9:16 platform safe zone: at least 140px clear from the top, 320px clear from the bottom, and 120px clear from the right-hand engagement rail.",
      },
    ],
  },
  {
    id: "cr-5",
    title: "Outdated Gen3 app screenshot shown in B-roll",
    tier: "issue",
    timestamp: "00:00:24",
    timestampHref: "#t=24",
    narrative: "Phone screen shows the legacy dark-tab navigation instead of the 2026 Today tab.",
    fields: [
      {
        kind: "rule",
        label: "Custom rule",
        value:
          "All mobile app recordings and UI mockups must use the current Oura App Today-tab architecture and updated typography; legacy 2024 navigation tabs and deprecated Readiness icons may not appear in new campaigns.",
      },
    ],
  },
];

/** The exact stress case the owner asked for: 10 typos + 10 disclaimer issues. */
export const TEN_PLUS_TEN_STRESS_RUN: ReviewRun = {
  id: "r-stress-20",
  durableRunId: "wf_01j9k8s1v4q9",
  assetLabel: "OURA_Holiday_Compilation_45s_v2.mp4",
  assetType: "video",
  durationSeconds: 45,
  thumbSeed: 42,
  integration: "Google Drive",
  status: "complete",
  resultTier: "issue",
  language: "English (US)",
  lastRun: "11 min ago",
  tabs: [
    { id: "typos", label: "Typos", findings: STRESS_TYPOS, checkRows: [] },
    { id: "mustAppear", label: "Disclaimers", findings: STRESS_DISCLAIMERS, checkRows: [] },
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

/** 32 findings across 5 checks + a very long filename. */
export const THIRTY_PLUS_FINDINGS_RUN: ReviewRun = {
  id: "r-scale-32",
  durableRunId: "wf_01j9k9t5w8r3",
  assetLabel: "04-niq-en-receipt-store-sign-dismissed-32f05916.mp4",
  assetType: "video",
  durationSeconds: 45,
  thumbSeed: 55,
  integration: "Google Drive",
  status: "complete",
  resultTier: "issue",
  language: "English - Global",
  lastRun: "1h ago",
  tabs: [
    {
      id: "neverSay",
      label: "Never say",
      findings: [
        {
          id: "m-ns1",
          title: "Banned claim: “cures insomnia”",
          tier: "issue",
          issueType: "Medical claim",
          timestamp: "00:00:07",
          timestampHref: "#t=7",
          narrative: "Presents the ring as a cure for a medical condition.",
          fields: [
            { label: "Banned term", value: "cures insomnia" },
            { label: "Detected text", value: "this ring basically cures insomnia" },
          ],
        },
        {
          id: "m-ns2",
          title: "Banned claim: “diagnoses sleep apnea”",
          tier: "issue",
          issueType: "Medical claim",
          timestamp: "00:00:14",
          timestampHref: "#t=14",
          narrative: "Claims diagnostic medical capability.",
          fields: [
            { label: "Banned term", value: "diagnoses" },
            { label: "Detected text", value: "it diagnoses sleep apnea overnight" },
          ],
        },
        {
          id: "m-ns3",
          title: "Banned claim: “prevents illness”",
          tier: "issue",
          issueType: "Medical claim",
          timestamp: "00:00:19",
          timestampHref: "#t=19",
          narrative: "Temperature trends cannot be framed as preventing illness.",
          fields: [
            { label: "Banned term", value: "prevents illness" },
            { label: "Detected text", value: "warns you early and prevents illness" },
          ],
        },
        {
          id: "m-ns4",
          title: "Banned claim: “clinical grade accuracy”",
          tier: "issue",
          issueType: "Unsubstantiated",
          timestamp: "00:00:26",
          timestampHref: "#t=26",
          narrative: "Avoid “clinical grade” without an approved study citation.",
          fields: [
            { label: "Banned term", value: "clinical grade" },
            { label: "Detected text", value: "clinical grade heart-rate tracking" },
          ],
        },
        {
          id: "m-ns5",
          title: "Possible banned phrase: “replaces your doctor”",
          tier: "unsure",
          timestamp: "00:00:33",
          timestampHref: "#t=33",
          uncertaintyNote:
            "The quoted text was not found in what Proof read from the asset, so check the wording against the asset.",
          narrative:
            "Creator jokes about needing fewer doctor visits; confirm exact spoken phrasing.",
          fields: [{ label: "Banned term", value: "replaces your doctor" }],
        },
      ],
      checkRows: [],
    },
    {
      id: "sayThis",
      label: "Say this (instead of)",
      findings: [
        {
          id: "m-st1",
          title: "Use “Oura Ring 4” instead of “Oura 4”",
          tier: "issue",
          timestamp: "00:00:03",
          timestampHref: "#t=3",
          before: "Unboxing the new Oura 4",
          after: "Unboxing the new Oura Ring 4",
          narrative: "Always include “Ring” on first mention.",
          fields: [],
        },
        {
          id: "m-st2",
          title: "Use “Readiness Score” instead of “Energy Score”",
          tier: "issue",
          timestamp: "00:00:12",
          timestampHref: "#t=12",
          before: "My Energy Score hit 92 today",
          after: "My Readiness Score hit 92 today",
          narrative: "Use Oura's official metric name.",
          fields: [],
        },
        {
          id: "m-st3",
          title: "Use “Oura Membership” instead of “monthly subscription”",
          tier: "issue",
          timestamp: "00:00:22",
          timestampHref: "#t=22",
          before: "Comes with a monthly subscription",
          after: "Includes Oura Membership",
          narrative: "Refer to the plan as Oura Membership.",
          fields: [],
        },
        {
          id: "m-st4",
          title: "Use “Symptom Radar” instead of “sick detector”",
          tier: "issue",
          timestamp: "00:00:30",
          timestampHref: "#t=30",
          before: "Built-in sick detector feature",
          after: "Symptom Radar feature",
          narrative: "Use the approved feature name.",
          fields: [],
        },
      ],
      checkRows: [],
    },
    { id: "typos", label: "Typos", findings: STRESS_TYPOS, checkRows: [] },
    {
      id: "mustAppear",
      label: "Disclaimers",
      findings: STRESS_DISCLAIMERS.slice(0, 8),
      checkRows: [],
    },
    { id: "customRule", label: "Custom rules", findings: LONG_CUSTOM_RULE_FINDINGS, checkRows: [] },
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

export const CUSTOM_RULES_LONG_RUN: ReviewRun = {
  id: "r-custom-long",
  durableRunId: "wf_01j9ka11b3c2",
  assetLabel: "OURA_Brand_Guidelines_Audit_Cut.mp4",
  assetType: "video",
  durationSeconds: 30,
  thumbSeed: 61,
  status: "complete",
  resultTier: "issue",
  language: "English (US)",
  lastRun: "35 min ago",
  tabs: [
    { id: "customRule", label: "Custom rules", findings: LONG_CUSTOM_RULE_FINDINGS, checkRows: [] },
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
  ],
};
