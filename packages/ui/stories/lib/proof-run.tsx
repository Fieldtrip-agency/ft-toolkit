import {
  AlertTriangle,
  ArrowRight,
  Check,
  FileImage,
  Files,
  FileText,
  FileVideo,
  Flag,
  FolderOpen,
  Play,
  Plus,
  RotateCcw,
  Type,
  Upload,
} from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "../../src/components/alert";
import { Badge } from "../../src/components/badge";
import { Button } from "../../src/components/button";
import {
  CheckResultActivity,
  CheckResultDialog,
  CheckResultGroup,
  CheckResultInspectSurface,
  CheckResultRow,
} from "../../src/components/check-result";
import { Chip } from "../../src/components/chip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../src/components/dropdown-menu";
import { FileName } from "../../src/components/file-name";
import {
  AnnotatedText,
  CheckStatusList,
  CheckStatusRow,
  FindingCard,
  FindingDiff,
  type FindingFact,
  FindingFacts,
  FindingFilterBar,
  type FindingFilterOption,
  FindingNote,
  FindingRuleText,
  type TextAnnotation,
} from "../../src/components/finding";
import { IconButton } from "../../src/components/icon-button";
import { MediaFrame } from "../../src/components/media-frame";
import { Popover, PopoverContent, PopoverTrigger } from "../../src/components/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../src/components/select";
import { StatusDot } from "../../src/components/status-dot";
import { TextLink } from "../../src/components/text-link";
import { MediaTimelinePlayer, type TimelineMarker } from "../../src/components/timeline-markers";
import { photoUrl } from "./pool-fixtures";
import {
  type AssetType,
  CANCELLED_VIDEO_RUN,
  type CheckGroup,
  FAILED_VIDEO_RUN,
  type Finding,
  HOLIDAY_VIDEO_RUN,
  PASSED_VIDEO_RUN,
  type ReviewRun,
  RUNNING_PROGRESS_SHARE,
  RUNNING_VIDEO_RUN,
  SINGLE_FINDING_IMAGE_RUN,
  STAGED_ASSETS,
  type StaleWarning,
  TEN_PLUS_TEN_STRESS_RUN,
  UNSURE_ONLY_TEXT_RUN,
} from "./proof-agent-fixtures";

type IndexedFinding = {
  finding: Finding;
  groupId: string;
  groupLabel: string;
  seconds: number | null;
};

const shortTimestamp = (timestamp: string) => timestamp.replace(/^00:0?/, "");

function timestampToSeconds(ts: string): number {
  const [h = 0, m = 0, s = 0] = ts.split(":").map(Number);
  return h * 3600 + m * 60 + s;
}

const ASSET_ICON = {
  video: FileVideo,
  image: FileImage,
  text: FileText,
} as const satisfies Record<AssetType, typeof FileVideo>;

function RowMedia({ type, seed }: { type: AssetType; seed?: number }) {
  return (
    <MediaFrame
      src={seed === undefined || type === "text" ? undefined : photoUrl(seed, 160)}
      alt=""
      aspect="square"
      radius="md"
      icon={ASSET_ICON[type]}
      className="size-12"
    />
  );
}

function RunStaleNotice({ warning }: { warning: StaleWarning }) {
  if (warning.type === "rules-changed") {
    return (
      <Alert variant="warning">
        <AlertTriangle />
        <AlertTitle>Client rules changed after this run.</AlertTitle>
        <AlertDescription>Rerun to check against the current rules.</AlertDescription>
        <AlertAction>
          <Button variant="secondary" size="sm">
            <RotateCcw />
            Rerun
          </Button>
        </AlertAction>
      </Alert>
    );
  }
  return (
    <Alert variant="warning">
      <AlertTriangle />
      <AlertTitle>Run used {warning.runLanguage}.</AlertTitle>
      <AlertDescription>Session is now {warning.sessionLanguage}.</AlertDescription>
      <AlertAction>
        <Button variant="secondary" size="sm">
          <RotateCcw />
          Rerun in {warning.sessionLanguage}
        </Button>
      </AlertAction>
    </Alert>
  );
}

function findingPreview(finding: Finding): ReactNode {
  if (finding.before && finding.after) {
    return `“${finding.before}” → “${finding.after}”`;
  }
  if (finding.narrative && finding.narrative.toLowerCase() !== finding.title.toLowerCase()) {
    return finding.narrative;
  }
  return undefined;
}

function buildNonRedundantFacts(finding: Finding): FindingFact[] {
  const titleLower = finding.title.toLowerCase();
  const diffLower = `${finding.before ?? ""} ${finding.after ?? ""}`.toLowerCase();
  return finding.fields
    .filter((field) => {
      if (field.kind === "rule" || field.href) return true;
      const val = field.value.trim().toLowerCase();
      if (!val) return false;
      return !titleLower.includes(val) && !diffLower.includes(val);
    })
    .map((field) => ({
      label: field.label,
      value:
        field.kind === "rule" ? (
          <FindingRuleText text={field.value} />
        ) : field.href ? (
          <TextLink href={field.href}>{field.value}</TextLink>
        ) : (
          field.value
        ),
    }));
}

function splitErrorMessage(message: string): string {
  return message
    .replace(/\s+—\s+([a-z])/g, (_, char: string) => `. ${char.toUpperCase()}`)
    .replace(/\s+—\s+/g, ". ");
}

function buildIndexedFindings(groups: readonly CheckGroup[]): IndexedFinding[] {
  const list: IndexedFinding[] = [];
  for (const group of groups) {
    for (const finding of group.findings) {
      list.push({
        finding,
        groupId: group.id,
        groupLabel: group.label,
        seconds: finding.timestamp ? timestampToSeconds(finding.timestamp) : null,
      });
    }
  }
  return list.sort((a, b) => {
    if (a.seconds !== null && b.seconds !== null) return a.seconds - b.seconds;
    if (a.seconds !== null) return -1;
    if (b.seconds !== null) return 1;
    return 0;
  });
}

function buildTextAnnotations(indexed: readonly IndexedFinding[]): TextAnnotation[] {
  const list: TextAnnotation[] = [];
  for (const entry of indexed) {
    const quote =
      entry.finding.before ??
      entry.finding.fields.find((f) => f.label === "Detected text")?.value ??
      entry.finding.fields[0]?.value;
    if (!quote) continue;
    list.push({
      id: entry.finding.id,
      quote: quote.replace(/^[“"]|[”"]$/g, ""),
      tone: entry.finding.tier === "issue" ? "destructive" : "warning",
    });
  }
  return list;
}

function rowVerdictBadge(run: ReviewRun): ReactNode {
  if (run.status === "processing") {
    return <StatusDot tone="info" pulse label={run.progress?.elapsed ?? "Analysing"} />;
  }
  if (run.status === "error" || run.parseError) {
    return (
      <Badge variant="destructive" size="md">
        Error
      </Badge>
    );
  }
  if (run.status === "cancelled") {
    return (
      <Badge variant="neutral" size="md">
        Cancelled
      </Badge>
    );
  }
  const count = (run.tabs ?? []).reduce((sum, group) => sum + group.findings.length, 0);
  if (count === 0) {
    return (
      <Badge variant="success" size="md">
        Pass
      </Badge>
    );
  }
  if (run.resultTier === "issue") {
    return (
      <Badge variant="destructive" size="md">
        {count === 1 ? "1 issue" : `${count} issues`}
      </Badge>
    );
  }
  return (
    <Badge variant="warning" size="md">
      {count === 1 ? "1 unsure" : `${count} unsure`}
    </Badge>
  );
}

function InspectMediaStage({
  run,
  indexed,
  currentTime,
  activeEntry,
  onSeek,
  onSelectId,
}: {
  run: ReviewRun;
  indexed: readonly IndexedFinding[];
  currentTime: number;
  activeEntry?: IndexedFinding;
  onSeek: (seconds: number) => void;
  onSelectId: (id: string) => void;
}) {
  if (run.assetType === "video") {
    const duration = run.durationSeconds ?? 30;
    const markers: TimelineMarker[] = indexed
      .filter((entry) => entry.seconds !== null)
      .map((entry) => ({
        id: entry.finding.id,
        at: entry.seconds ?? 0,
        label: entry.finding.title,
        tone: entry.finding.tier === "issue" ? "destructive" : "warning",
      }));

    const activeLabel = activeEntry?.finding.timestamp
      ? `${shortTimestamp(activeEntry.finding.timestamp)} · ${activeEntry.finding.title}`
      : undefined;

    return (
      <MediaTimelinePlayer
        poster={run.thumbSeed === undefined ? undefined : photoUrl(run.thumbSeed, 720)}
        alt={run.assetLabel}
        aspect="9/16"
        duration={duration}
        currentTime={currentTime}
        activeLabel={activeLabel}
        onSeek={onSeek}
        markers={markers}
        activeMarkerId={activeEntry?.finding.id}
        onSelectMarker={onSelectId}
      />
    );
  }

  if (run.assetType === "image") {
    return (
      <div className="flex h-full min-h-0 w-full flex-col items-center justify-center gap-3">
        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
          <MediaFrame
            src={run.thumbSeed === undefined ? undefined : photoUrl(run.thumbSeed, 720)}
            alt={run.assetLabel}
            aspect="4/5"
            radius="xl"
            icon={FileImage}
            className="h-full max-w-full rounded-2xl"
          />
        </div>
        <span className="text-sm text-muted-foreground">Static image · 4:5 portrait</span>
      </div>
    );
  }

  return (
    <AnnotatedText
      label={run.assetLabel}
      text={run.textContent ?? "No text content available."}
      annotations={buildTextAnnotations(indexed)}
      activeId={activeEntry?.finding.id}
      onSelect={onSelectId}
    />
  );
}

function ProofFindingCard({
  entry,
  selected,
  reported,
  onSelect,
  onJumpToTimestamp,
  onToggleReport,
}: {
  entry: IndexedFinding;
  selected: boolean;
  reported: boolean;
  onSelect: () => void;
  onJumpToTimestamp: (seconds: number) => void;
  onToggleReport: () => void;
}) {
  const { finding } = entry;
  const factItems = buildNonRedundantFacts(finding);
  const reportLabel = reported
    ? finding.reportedReason
      ? `Reported (${finding.reportedReason}). Click to undo`
      : "Reported. Click to undo"
    : "Report a problem";

  return (
    <FindingCard
      tone={finding.tier === "issue" ? "destructive" : "warning"}
      title={finding.title}
      preview={findingPreview(finding)}
      location={
        entry.seconds !== null && finding.timestamp ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onSelect();
              onJumpToTimestamp(entry.seconds ?? 0);
            }}
            className="inline-flex h-7 items-center gap-1 rounded-full bg-control px-2.5 font-mono text-sm tabular-nums text-foreground outline-none transition-colors duration-(--duration-fast) ease-out-expo hover:bg-primary hover:text-primary-foreground focus-visible:focus-ring"
          >
            <Play className="size-3" />
            {shortTimestamp(finding.timestamp)}
          </button>
        ) : undefined
      }
      headerAction={
        <IconButton
          label={reportLabel}
          variant="ghost"
          size="icon-xs"
          tone={reported ? "warning" : "default"}
          onClick={(event) => {
            event.stopPropagation();
            onToggleReport();
          }}
        >
          <Flag />
        </IconButton>
      }
      selected={selected}
      onSelect={onSelect}
    >
      {finding.uncertaintyNote ? <FindingNote>{finding.uncertaintyNote}</FindingNote> : null}
      <p className="text-sm text-foreground text-pretty">{finding.narrative}</p>
      {finding.before || finding.after ? (
        <FindingDiff before={finding.before} after={finding.after} />
      ) : null}
      {factItems.length > 0 ? <FindingFacts items={factItems} /> : null}
    </FindingCard>
  );
}

function buildSectionTabs(totalFindings: number, passedCount: number): FindingFilterOption[] {
  const items: FindingFilterOption[] = [{ id: "issues", label: "Issues", count: totalFindings }];
  if (passedCount > 0) {
    items.push({ id: "passed", label: "Passed", count: passedCount });
  }
  return items;
}

function ProofInspectBody({
  run,
  indexed,
  passedRows,
  sectionTab,
  checkFilter,
  activeEntry,
  reportedIds,
  onSectionTabChange,
  onCheckFilterChange,
  onSelectById,
  onSeek,
  onToggleReport,
}: {
  run: ReviewRun;
  indexed: readonly IndexedFinding[];
  passedRows: readonly CheckGroup["checkRows"][number][];
  sectionTab: "issues" | "passed";
  checkFilter: string;
  activeEntry?: IndexedFinding;
  reportedIds: Record<string, boolean>;
  onSectionTabChange: (next: "issues" | "passed") => void;
  onCheckFilterChange: (next: string) => void;
  onSelectById: (id: string) => void;
  onSeek: (seconds: number) => void;
  onToggleReport: (id: string) => void;
}) {
  const groupsWithFindings = (run.tabs ?? []).filter((group) => group.findings.length > 0);
  const isAllPass = indexed.length === 0 && passedRows.length > 0;
  const filtered = indexed.filter((item) => checkFilter === "all" || item.groupId === checkFilter);
  const sectionTabs = buildSectionTabs(indexed.length, passedRows.length);

  if (isAllPass) {
    return (
      <div className="flex flex-col gap-5">
        <div className="surface-card flex items-center gap-4 rounded-2xl p-6">
          <span
            aria-hidden
            className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-fieldtrip-green-light text-foreground"
          >
            <Check className="size-6" />
          </span>
          <div className="flex flex-col gap-0.5">
            <h3 className="text-heading text-foreground">All {passedRows.length} checks passed</h3>
            <p className="text-sm text-muted-foreground">
              No issues or uncertainties found across this asset.
            </p>
          </div>
        </div>
        <CheckStatusList>
          {passedRows.map((row) => (
            <CheckStatusRow
              key={row.id}
              title={row.title}
              description={row.description}
              verdict={row.verdict}
              action={
                <IconButton
                  label={`Report missed problem in ${row.title}`}
                  variant="ghost"
                  size="icon-xs"
                  className="text-subtle-foreground opacity-0 group-hover/check-row:opacity-100 focus-visible:opacity-100"
                >
                  <Flag />
                </IconButton>
              }
            />
          ))}
        </CheckStatusList>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <FindingFilterBar
          items={sectionTabs}
          value={sectionTab}
          onValueChange={(next) => onSectionTabChange(next === "passed" ? "passed" : "issues")}
        />
        {sectionTab === "issues" && groupsWithFindings.length > 1 ? (
          <Select value={checkFilter} onValueChange={onCheckFilterChange}>
            <SelectTrigger size="sm" aria-label="Filter by check" className="w-auto min-w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="all">All checks ({indexed.length})</SelectItem>
              {groupsWithFindings.map((group) => (
                <SelectItem key={group.id} value={group.id}>
                  {group.label} ({group.findings.length})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
      </div>

      {sectionTab === "passed" ? (
        <CheckStatusList>
          {passedRows.map((row) => (
            <CheckStatusRow
              key={row.id}
              title={row.title}
              description={row.description}
              verdict={row.verdict}
              action={
                <IconButton
                  label={`Report missed problem in ${row.title}`}
                  variant="ghost"
                  size="icon-xs"
                  className="text-subtle-foreground opacity-0 group-hover/check-row:opacity-100 focus-visible:opacity-100"
                >
                  <Flag />
                </IconButton>
              }
            />
          ))}
        </CheckStatusList>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((entry) => (
            <ProofFindingCard
              key={entry.finding.id}
              entry={entry}
              selected={activeEntry?.finding.id === entry.finding.id}
              reported={Boolean(reportedIds[entry.finding.id])}
              onSelect={() => onSelectById(entry.finding.id)}
              onJumpToTimestamp={onSeek}
              onToggleReport={() => onToggleReport(entry.finding.id)}
            />
          ))}
        </div>
      )}
    </>
  );
}

function useInspectState(run: ReviewRun) {
  const groups = useMemo(() => run.tabs ?? [], [run.tabs]);
  const indexed = useMemo(() => buildIndexedFindings(groups), [groups]);
  const passedRows = useMemo(() => groups.flatMap((group) => group.checkRows), [groups]);

  const [sectionTab, setSectionTab] = useState<"issues" | "passed">("issues");
  const [checkFilter, setCheckFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string>(() => indexed[0]?.finding.id ?? "");
  const [currentTime, setCurrentTime] = useState<number>(() => indexed[0]?.seconds ?? 0);
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const item of indexed) {
      if (item.finding.reportedReason) initial[item.finding.id] = true;
    }
    return initial;
  });

  const filtered = indexed.filter((item) => checkFilter === "all" || item.groupId === checkFilter);
  const activeEntry =
    filtered.find((item) => item.finding.id === selectedId) ??
    indexed.find((item) => item.finding.id === selectedId) ??
    filtered[0];

  const selectById = (id: string) => {
    setSelectedId(id);
    const hit = indexed.find((item) => item.finding.id === id);
    if (hit?.seconds !== null && hit?.seconds !== undefined) {
      setCurrentTime(hit.seconds);
    }
  };

  const handleCheckFilterChange = (next: string) => {
    setCheckFilter(next);
    const first = indexed.find((item) => next === "all" || item.groupId === next);
    if (first) selectById(first.finding.id);
  };

  const toggleReport = (id: string) => {
    setReportedIds((current) => ({ ...current, [id]: !current[id] }));
  };

  return {
    indexed,
    passedRows,
    sectionTab,
    checkFilter,
    activeEntry,
    currentTime,
    reportedIds,
    setSectionTab,
    setCurrentTime,
    selectById,
    handleCheckFilterChange,
    toggleReport,
  };
}

/** Standalone breathable two-half inspection view (used in Blocks stories). */
export function ProofInspectView({
  run,
  position,
  onPrevious,
  onNext,
  hasPrevious,
  hasNext,
  onClose,
}: {
  run: ReviewRun;
  position?: string;
  onPrevious?: () => void;
  onNext?: () => void;
  hasPrevious?: boolean;
  hasNext?: boolean;
  onClose?: () => void;
}) {
  const state = useInspectState(run);

  return (
    <CheckResultInspectSurface
      title={<FileName name={run.assetLabel} />}
      description={`${run.language} · ${run.lastRun}`}
      badge={rowVerdictBadge(run)}
      position={position}
      onPrevious={onPrevious}
      onNext={onNext}
      hasPrevious={hasPrevious}
      hasNext={hasNext}
      actions={
        run.staleWarning ? undefined : (
          <Button variant="secondary" size="sm">
            <RotateCcw />
            Rerun
          </Button>
        )
      }
      notice={run.staleWarning ? <RunStaleNotice warning={run.staleWarning} /> : undefined}
      onClose={onClose}
      media={
        <InspectMediaStage
          run={run}
          indexed={state.indexed}
          currentTime={state.currentTime}
          activeEntry={state.activeEntry}
          onSeek={state.setCurrentTime}
          onSelectId={state.selectById}
        />
      }
    >
      <ProofInspectBody
        run={run}
        indexed={state.indexed}
        passedRows={state.passedRows}
        sectionTab={state.sectionTab}
        checkFilter={state.checkFilter}
        activeEntry={state.activeEntry}
        reportedIds={state.reportedIds}
        onSectionTabChange={state.setSectionTab}
        onCheckFilterChange={state.handleCheckFilterChange}
        onSelectById={state.selectById}
        onSeek={state.setCurrentTime}
        onToggleReport={state.toggleReport}
      />
    </CheckResultInspectSurface>
  );
}

function ProofInspectDialog({
  run,
  position,
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
  onClose,
}: {
  run: ReviewRun;
  position?: string;
  hasPrevious?: boolean;
  hasNext?: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
  onClose: () => void;
}) {
  const state = useInspectState(run);

  return (
    <CheckResultDialog
      open
      onOpenChange={(next) => !next && onClose()}
      title={<FileName name={run.assetLabel} />}
      description={`${run.language} · ${run.lastRun}`}
      badge={rowVerdictBadge(run)}
      position={position}
      hasPrevious={hasPrevious}
      hasNext={hasNext}
      onPrevious={onPrevious}
      onNext={onNext}
      actions={
        run.staleWarning ? undefined : (
          <Button variant="secondary" size="sm">
            <RotateCcw />
            Rerun
          </Button>
        )
      }
      notice={run.staleWarning ? <RunStaleNotice warning={run.staleWarning} /> : undefined}
      media={
        <InspectMediaStage
          run={run}
          indexed={state.indexed}
          currentTime={state.currentTime}
          activeEntry={state.activeEntry}
          onSeek={state.setCurrentTime}
          onSelectId={state.selectById}
        />
      }
    >
      <ProofInspectBody
        run={run}
        indexed={state.indexed}
        passedRows={state.passedRows}
        sectionTab={state.sectionTab}
        checkFilter={state.checkFilter}
        activeEntry={state.activeEntry}
        reportedIds={state.reportedIds}
        onSectionTabChange={state.setSectionTab}
        onCheckFilterChange={state.handleCheckFilterChange}
        onSelectById={state.selectById}
        onSeek={state.setCurrentTime}
        onToggleReport={state.toggleReport}
      />
    </CheckResultDialog>
  );
}

/** One Vercel-build-style session row for any ReviewRun. */
export function ProofAssetRow({ run, onOpen }: { run: ReviewRun; onOpen?: () => void }) {
  const isError = run.status === "error" || Boolean(run.parseError);
  const isRunning = run.status === "processing";
  const isCancelled = run.status === "cancelled";

  const description = isError
    ? splitErrorMessage(
        run.parseError ??
          run.errorMessage ??
          "Something went wrong while analyzing this asset. Try rerunning it.",
      )
    : isCancelled
      ? "Analysis cancelled before checks finished."
      : isRunning
        ? run.language
        : `${run.language} · ${run.lastRun}`;

  return (
    <CheckResultRow
      media={<RowMedia type={run.assetType} seed={run.thumbSeed} />}
      title={<FileName name={run.assetLabel} />}
      description={description}
      badge={rowVerdictBadge(run)}
      action={
        isError || isCancelled ? (
          <Button variant="secondary" size="sm">
            <RotateCcw />
            Retry
          </Button>
        ) : undefined
      }
      onOpen={isRunning || isError || isCancelled ? undefined : onOpen}
    >
      {isRunning && run.progress ? (
        <CheckResultActivity
          variant="inline"
          percent={Math.round(run.progress.share * 100)}
          progressLabel={`${run.progress.checksDone} of ${run.progress.checksRequested} checks done`}
          lines={run.progress.activityLines}
          notice={run.progress.notice}
        />
      ) : null}
    </CheckResultRow>
  );
}

function makePassedRun(
  id: string,
  assetLabel: string,
  assetType: AssetType,
  thumbSeed: number,
  lastRun: string,
): ReviewRun {
  return {
    id,
    durableRunId: `wf_${id}`,
    assetLabel,
    assetType,
    thumbSeed,
    status: "complete",
    resultTier: "pass",
    language: "English (US)",
    lastRun,
    tabs: PASSED_VIDEO_RUN.checks.map((check) => ({
      id: check.id,
      label: check.title,
      findings: [],
      checkRows: [
        { id: check.id, title: check.title, description: check.description, verdict: "pass" },
      ],
    })),
  };
}

export function buildPassedRun(): ReviewRun {
  return makePassedRun(
    PASSED_VIDEO_RUN.id,
    PASSED_VIDEO_RUN.assetLabel,
    "video",
    PASSED_VIDEO_RUN.thumbSeed,
    PASSED_VIDEO_RUN.lastRun,
  );
}

export function buildRunningRun(): ReviewRun {
  return {
    id: RUNNING_VIDEO_RUN.id,
    assetLabel: RUNNING_VIDEO_RUN.assetLabel,
    assetType: "video",
    thumbSeed: RUNNING_VIDEO_RUN.thumbSeed,
    status: "processing",
    language: RUNNING_VIDEO_RUN.language,
    lastRun: RUNNING_VIDEO_RUN.elapsed,
    progress: {
      elapsed: RUNNING_VIDEO_RUN.elapsed,
      checksDone: RUNNING_VIDEO_RUN.checksDone,
      checksRequested: RUNNING_VIDEO_RUN.checksRequested,
      share: RUNNING_PROGRESS_SHARE,
      activityLines: RUNNING_VIDEO_RUN.activityLines,
    },
  };
}

export function buildFailedRun(): ReviewRun {
  return {
    id: FAILED_VIDEO_RUN.id,
    durableRunId: FAILED_VIDEO_RUN.durableRunId,
    assetLabel: FAILED_VIDEO_RUN.assetLabel,
    assetType: "video",
    status: "error",
    language: FAILED_VIDEO_RUN.language,
    lastRun: FAILED_VIDEO_RUN.lastRun,
    retryable: true,
    errorMessage: FAILED_VIDEO_RUN.errorMessage,
  };
}

/** Realistic 13-asset Proof session matching real Neon stats (~60% video, ~30% image, ~10% text;
 * ~55% passing cleanly, one live analysing asset, four needing revision, and one error). */
export const REALISTIC_SESSION_RUNS: readonly ReviewRun[] = [
  buildRunningRun(),
  HOLIDAY_VIDEO_RUN,
  TEN_PLUS_TEN_STRESS_RUN,
  SINGLE_FINDING_IMAGE_RUN,
  UNSURE_ONLY_TEXT_RUN,
  buildFailedRun(),
  buildPassedRun(),
  makePassedRun("p2", "OURA_Ring4_Unboxing_9x16_v2.mp4", "video", 23, "Yesterday"),
  makePassedRun("p3", "OURA_Morning_Routine_HookA.mp4", "video", 32, "Yesterday"),
  makePassedRun("p4", "OURA_Static_Readiness_4x5.png", "image", 35, "Yesterday"),
  makePassedRun("p5", "OURA_Static_SleepStages_4x5.png", "image", 47, "2 days ago"),
  makePassedRun("p6", "OURA_GiftGuide_Carousel_01.png", "image", 41, "2 days ago"),
  makePassedRun("p7", "OURA_Founder_Voiceover_Cut.mp4", "video", 44, "2 days ago"),
];

function partitionSessionRuns(runs: readonly ReviewRun[]) {
  const running: ReviewRun[] = [];
  const needsRevision: ReviewRun[] = [];
  const errors: ReviewRun[] = [];
  const passed: ReviewRun[] = [];

  for (const run of runs) {
    if (run.status === "processing") {
      running.push(run);
    } else if (run.status === "error" || run.status === "cancelled" || run.parseError) {
      errors.push(run);
    } else if ((run.tabs ?? []).some((group) => group.findings.length > 0)) {
      needsRevision.push(run);
    } else {
      passed.push(run);
    }
  }
  return { running, needsRevision, errors, passed };
}

function buildSessionFilterItems(
  total: number,
  groups: ReturnType<typeof partitionSessionRuns>,
): FindingFilterOption[] {
  const items: FindingFilterOption[] = [{ id: "all", label: "All", count: total }];
  if (groups.running.length > 0) {
    items.push({ id: "running", label: "Analysing", count: groups.running.length });
  }
  if (groups.needsRevision.length > 0) {
    items.push({ id: "revision", label: "Needs revision", count: groups.needsRevision.length });
  }
  if (groups.passed.length > 0) {
    items.push({ id: "passed", label: "Passed", count: groups.passed.length });
  }
  if (groups.errors.length > 0) {
    items.push({ id: "error", label: "Errors", count: groups.errors.length });
  }
  return items;
}

/** Vercel-build-style grouped session list: clicking any completed asset opens the full-screen
 * two-half CheckResultDialog with prev/next asset stepping. */
export function ProofSessionList({
  runs = REALISTIC_SESSION_RUNS,
  initialOpenRunId,
}: {
  runs?: readonly ReviewRun[];
  initialOpenRunId?: string;
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [openRunId, setOpenRunId] = useState<string | null>(initialOpenRunId ?? null);

  const grouped = useMemo(() => partitionSessionRuns(runs), [runs]);
  const { running, needsRevision, errors, passed } = grouped;

  const inspectableRuns = [...needsRevision, ...passed];
  const openIndex = inspectableRuns.findIndex((run) => run.id === openRunId);
  const openRun = openIndex >= 0 ? inspectableRuns[openIndex] : null;
  const filterItems = buildSessionFilterItems(runs.length, grouped);

  const showGroup = (id: string) => statusFilter === "all" || statusFilter === id;

  return (
    <>
      <div className="flex flex-col gap-5">
        <FindingFilterBar
          items={filterItems}
          value={statusFilter}
          onValueChange={setStatusFilter}
        />

        {showGroup("running") && running.length > 0 ? (
          <CheckResultGroup title="Analysing" count={running.length}>
            {running.map((run) => (
              <ProofAssetRow key={run.id} run={run} />
            ))}
          </CheckResultGroup>
        ) : null}

        {showGroup("revision") && needsRevision.length > 0 ? (
          <CheckResultGroup title="Needs revision" count={needsRevision.length}>
            {needsRevision.map((run) => (
              <ProofAssetRow key={run.id} run={run} onOpen={() => setOpenRunId(run.id)} />
            ))}
          </CheckResultGroup>
        ) : null}

        {showGroup("error") && errors.length > 0 ? (
          <CheckResultGroup title="Errors" count={errors.length}>
            {errors.map((run) => (
              <ProofAssetRow key={run.id} run={run} />
            ))}
          </CheckResultGroup>
        ) : null}

        {showGroup("passed") && passed.length > 0 ? (
          <CheckResultGroup
            title="Passed"
            count={passed.length}
            collapsible={statusFilter === "all"}
            defaultOpen={statusFilter === "passed" || passed.length <= 4}
          >
            {passed.map((run) => (
              <ProofAssetRow key={run.id} run={run} onOpen={() => setOpenRunId(run.id)} />
            ))}
          </CheckResultGroup>
        ) : null}
      </div>

      {openRun ? (
        <ProofInspectDialog
          key={openRun.id}
          run={openRun}
          position={`${openIndex + 1} of ${inspectableRuns.length}`}
          hasPrevious={openIndex > 0}
          hasNext={openIndex < inspectableRuns.length - 1}
          onPrevious={() => {
            const prev = inspectableRuns[openIndex - 1];
            if (prev) setOpenRunId(prev.id);
          }}
          onNext={() => {
            const next = inspectableRuns[openIndex + 1];
            if (next) setOpenRunId(next.id);
          }}
          onClose={() => setOpenRunId(null)}
        />
      ) : null}
    </>
  );
}

export function CancelledRunRow() {
  return (
    <CheckResultGroup title="Cancelled" count={1}>
      <ProofAssetRow run={CANCELLED_VIDEO_RUN} />
    </CheckResultGroup>
  );
}

type StagedAsset = (typeof STAGED_ASSETS)[number];

function StagedChip({ asset, onRemove }: { asset: StagedAsset; onRemove: () => void }) {
  return (
    <Chip
      icon={asset.type === "video" ? <FileVideo /> : <FileText />}
      removeLabel={`Remove ${asset.name}`}
      onRemove={onRemove}
      className="max-w-64 bg-card shadow-floating"
    >
      <FileName name={asset.name} />
    </Chip>
  );
}

export function AnalyseBar() {
  const [staged, setStaged] = useState<readonly StagedAsset[]>(STAGED_ASSETS);
  const remove = (id: string) => setStaged(staged.filter((item) => item.id !== id));
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton label="Add" variant="secondary" className="bg-card shadow-floating">
              <Plus />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start">
            <DropdownMenuItem>
              <FolderOpen />
              Google Drive
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Upload />
              Upload media
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Type />
              Add text
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="hidden flex-wrap items-center justify-center gap-2 sm:flex">
          {staged.map((asset) => (
            <StagedChip key={asset.id} asset={asset} onRemove={() => remove(asset.id)} />
          ))}
        </div>
        {staged.length > 0 ? (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="secondary" className="bg-card shadow-floating sm:hidden">
                <Files />
                {staged.length === 1 ? "1 file" : `${staged.length} files`}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              side="top"
              className="flex w-auto max-w-[calc(100vw-2rem)] flex-col items-start gap-2"
            >
              {staged.map((asset) => (
                <StagedChip key={asset.id} asset={asset} onRemove={() => remove(asset.id)} />
              ))}
            </PopoverContent>
          </Popover>
        ) : null}
        <Button disabled={staged.length === 0} className="shadow-floating">
          {staged.length > 1 ? `Analyse ${staged.length}` : "Analyse"}
          <ArrowRight />
        </Button>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        Results aren't always perfect. Please use your own judgment and don't trust the model
        blindly.
      </p>
    </div>
  );
}
