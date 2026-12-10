import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText, X } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Asset, AssetAction, AssetVideo } from "../../src/components/asset";
import { Button } from "../../src/components/button";
import { Card, CardDescription, CardTitle } from "../../src/components/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../src/components/dialog";
import { Dropzone, DropzoneFile } from "../../src/components/dropzone";
import { Field, FieldGroup, FieldLabel } from "../../src/components/field";
import { IconButton } from "../../src/components/icon-button";
import { Input } from "../../src/components/input";
import { Stack } from "../../src/components/layout";
import { Page, PageBackLink, PageHeader } from "../../src/components/page";
import { Progress } from "../../src/components/progress";
import { CREATOR_PROFILE, photoUrl, SAMPLE_VIDEO_URL } from "../lib/pool-fixtures";
import { CLIENT } from "../lib/proof-agent-fixtures";

const meta = {
  title: "Blocks/Upload",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type PickedFile = { id: string; name: string; size: number; url: string; seed?: number };

const toPicked = (file: File): PickedFile => ({
  id: crypto.randomUUID(),
  name: file.name,
  size: file.size,
  url: URL.createObjectURL(file),
});

const GUIDELINES: PickedFile = {
  id: "guidelines",
  name: `${CLIENT.name} brand voice guidelines 2026.pdf`,
  size: 3_240_000,
  url: "#",
};

/** Proof, features/clients/…/custom-rule-file-dialog.tsx: one PDF, picked and uploaded on Add. */
function DocumentRuleDialog({ initialFile }: { initialFile?: PickedFile }) {
  const [file, setFile] = useState(initialFile);
  const [title, setTitle] = useState(initialFile?.name ?? "");
  return (
    <Dialog defaultOpen>
      <DialogContent dismissible={false}>
        <DialogHeader>
          <DialogTitle>New document rule</DialogTitle>
          <DialogDescription>Applies to: {CLIENT.name}</DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <Field>
            <FieldLabel>File</FieldLabel>
            {file ? (
              <DropzoneFile name={file.name} size={file.size} onRemove={() => setFile(undefined)} />
            ) : (
              <Dropzone
                accept="application/pdf"
                maxSize={25 * 1024 * 1024}
                title="Drop a PDF here"
                description="or click to browse · PDF up to 25 MB"
                onFiles={([picked]) => {
                  if (!picked) return;
                  setFile(toPicked(picked));
                  if (!title.trim()) setTitle(picked.name);
                }}
              />
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="rule-title">Title</FieldLabel>
            <Input
              id="rule-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Rule title"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="rule-note">Note (optional)</FieldLabel>
            <Input id="rule-note" placeholder="Optional note for the Agent" />
          </Field>
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button disabled={!file || !title.trim()}>Add</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Proof's document rule before a file is picked: the zone takes the field, one PDF up to 25 MB. */
export const DocumentRule: Story = {
  parameters: { layout: "fullscreen" },
  render: () => <DocumentRuleDialog />,
};

/** Once picked, the file takes the zone's place as a row: its name with the format, its size, and Remove. It says nothing about uploading, because the dialog uploads it on Add. */
export const DocumentRulePicked: Story = {
  parameters: { layout: "fullscreen" },
  render: () => <DocumentRuleDialog initialFile={GUIDELINES} />,
};

const SUBMISSION_LIMIT = 50;

/** The brief opens in a new tab: beside the title on a wider screen, beside Submit on a phone, where
 * the thumb already is. */
function BriefButton({
  size,
  className,
}: Pick<ComponentProps<typeof IconButton>, "size" | "className">) {
  return (
    <IconButton label="Open brief" variant="secondary" size={size} className={className} asChild>
      <a href="#brief" target="_blank" rel="noopener noreferrer">
        <FileText />
      </a>
    </IconButton>
  );
}

/** Pool, creator-submit-view.tsx with asset-upload-grid.tsx: videos for the next submission, laid out
 * as a kit full-screen flow, a framed narrow page with Submit pinned to the bottom. */
function SubmitVideosPage({ initialVideos }: { initialVideos: PickedFile[] }) {
  const [videos, setVideos] = useState(initialVideos);
  const dropzoneProps = {
    multiple: true,
    accept: "video/mp4,video/quicktime",
    maxSize: 1024 * 1024 * 1024,
    onFiles: (accepted: File[]) =>
      setVideos((current) => [...current, ...accepted.map(toPicked)].slice(0, SUBMISSION_LIMIT)),
  };
  return (
    <Page frame size="narrow">
      <PageHeader
        back={<PageBackLink href="#collaboration">Glossier - Holiday gifting UGC</PageBackLink>}
        title="Submit videos"
        description="These videos will be sent as Submission 2."
        actions={<BriefButton className="max-sm:hidden" />}
      />
      <div className="@container flex grow flex-col">
        {videos.length === 0 ? (
          <Dropzone
            {...dropzoneProps}
            title="Add videos"
            description="MP4 or MOV · Max 1 GB each"
            className="min-h-64 grow"
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 @lg:grid-cols-3 @2xl:grid-cols-4">
            {videos.map((video) => (
              <Asset
                key={video.id}
                name={video.name}
                actions={
                  <AssetAction
                    label="Remove"
                    onClick={() =>
                      setVideos((current) => current.filter((item) => item.id !== video.id))
                    }
                  >
                    <X />
                  </AssetAction>
                }
              >
                <AssetVideo
                  src={video.url}
                  poster={video.seed ? photoUrl(video.seed) : undefined}
                />
              </Asset>
            ))}
            {videos.length < SUBMISSION_LIMIT ? (
              <Dropzone
                {...dropzoneProps}
                variant="slot"
                title="Add video"
                className="aspect-9/16"
              />
            ) : null}
          </div>
        )}
      </div>
      <div className="sticky bottom-0 flex justify-end gap-2 bg-background py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button size="lg" disabled={videos.length === 0} className="max-sm:flex-1">
          {videos.length === 0
            ? "Submit"
            : `Submit ${videos.length} ${videos.length === 1 ? "video" : "videos"}`}
        </Button>
        <BriefButton size="icon-lg" className="sm:hidden" />
      </div>
    </Page>
  );
}

/** Before any video. The zone takes the room down to Submit, one large target to tap or drop on, titled "Add videos" because a phone can't drop, with the formats and the size limit. */
export const SubmitVideos: Story = {
  parameters: { layout: "fullscreen" },
  render: () => <SubmitVideosPage initialVideos={[]} />,
};

/** With videos in, the zone is gone: they show as themselves, Assets that play in place, each with Remove (always shown on a phone, which has no hover), and the next video's place waits as an empty slot at the end of the grid. Two columns on a phone, three or four on a wider screen. Submit counts what it will send. */
export const SubmitVideosPicked: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <SubmitVideosPage
      initialVideos={CREATOR_PROFILE.portfolio.slice(0, 3).map((video) => ({
        id: video.id,
        name: video.filename,
        size: 0,
        url: SAMPLE_VIDEO_URL,
        seed: video.seed,
      }))}
    />
  ),
};

const BATCH = [
  { name: "Glossier - Balm Dotcom hook.mp4", size: 88_400_000, status: "uploaded" },
  {
    name: "Glossier - Balm Dotcom, close-up texture shot.mov",
    size: 212_600_000,
    status: "uploaded",
  },
  {
    name: "Glossier - You perfume unboxing.mp4",
    size: 141_300_000,
    status: "uploading",
    progress: 38,
  },
  { name: "Glossier - Cloud Paint swatches.mp4", size: 64_900_000, status: "waiting" },
  { name: "Glossier - holiday set, get ready with me.mov", size: 402_000_000, status: "waiting" },
  { name: "Glossier - outro.mp4", size: 12_700_000, status: "waiting" },
] as const;

/** Pool, upload-progress-panel.tsx with upload-file-list.tsx: a submission uploading, the whole batch on one bar and each file in a row. */
export const UploadProgress: Story = {
  render: () => (
    <Stack gap="lg" className="w-full max-w-md">
      <Card>
        <Stack gap="xs">
          <CardTitle>Uploading Submission 2</CardTitle>
          <CardDescription>Uploading 3 of 6</CardDescription>
        </Stack>
        <Stack gap="sm">
          <Progress value={48} aria-label="Submission upload" />
          <div className="flex items-center justify-between text-sm text-muted-foreground tabular-nums">
            <span className="font-medium text-foreground">48%</span>
            <span>About 2 min left</span>
          </div>
        </Stack>
        <Stack gap="sm">
          {BATCH.map((file) => (
            <DropzoneFile
              key={file.name}
              name={file.name}
              size={file.size}
              status={file.status}
              progress={"progress" in file ? file.progress : undefined}
            />
          ))}
        </Stack>
      </Card>
      <p className="text-center text-sm font-medium">Keep this tab open until it's done</p>
    </Stack>
  ),
};
