import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { Dropzone, DropzoneFile } from "../../src/components/dropzone";
import { Stack } from "../../src/components/layout";

const MAX_SIZE = 150 * 1024 * 1024;
const TITLE = "Drop videos here";
const RULES = "or click to browse · MP4 or MOV up to 150 MB";
const FULL = "You can add a maximum of 5 highlights.";

const meta = {
  title: "Molecules/Dropzone",
  component: Dropzone,
  parameters: { layout: "padded" },
  args: {
    onFiles: () => {},
    accept: "video/mp4,video/quicktime",
    title: TITLE,
    maxSize: MAX_SIZE,
    multiple: true,
    description: RULES,
  },
  decorators: [
    (Story) => (
      <div className="w-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Dropzone>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Idle, error and disabled zones, the `slot` that waits for the next file at the end of a grid of picked ones, then a file in each state of its upload: picked, waiting, uploading, uploaded and failed. A file row is a tile, so it takes its surface from where it sits: cream here on the white page, white inside a Card, as in Blocks/Upload. The drag-over state is its own story, DragOver. */
export const AllStates: Story = {
  render: () => (
    <div className="grid gap-4">
      <Dropzone onFiles={() => {}} multiple title={TITLE} description={RULES} />
      <Dropzone
        onFiles={() => {}}
        multiple
        title={TITLE}
        description={RULES}
        error="hook-final.mov is 212 MB. Max 150 MB each."
      />
      <Dropzone onFiles={() => {}} title={TITLE} description={FULL} disabled />
      <div className="grid w-40">
        <Dropzone
          onFiles={() => {}}
          multiple
          variant="slot"
          title="Add video"
          className="aspect-9/16"
        />
      </div>
      <Stack gap="sm">
        <DropzoneFile
          name="Glossier brand guidelines 2026.pdf"
          size={3_240_000}
          onRemove={() => {}}
        />
        <DropzoneFile name="Liquid Death - taste test.mp4" size={41_900_000} status="waiting" />
        <DropzoneFile
          name="Glossier - Balm Dotcom hook, final cut with captions.mp4"
          size={88_400_000}
          status="uploading"
          progress={64}
          onRemove={() => {}}
        />
        <DropzoneFile name="Oura - morning routine.mov" size={96_400_000} status="uploaded" />
        <DropzoneFile
          name="Nutramax - unboxing raw.mov"
          size={612_100_000}
          status="failed"
          error="Connection lost. Try again."
          onRetry={() => {}}
          onRemove={() => {}}
        />
      </Stack>
    </div>
  ),
};

export const Idle: Story = {};

/** A file held over the zone: it fills with ink and says so. Nothing moves. */
export const DragOver: Story = {
  play: ({ canvasElement }) => {
    canvasElement
      .querySelector('[data-slot="dropzone"]')
      ?.dispatchEvent(new Event("dragenter", { bubbles: true, cancelable: true }));
  },
};

export const WithError: Story = {
  args: { error: "hook-final.mov is 212 MB. Max 150 MB each." },
};

export const Disabled: Story = {
  args: { disabled: true, description: FULL },
};

type UploadingFile = { id: string; file: File; progress: number };

/** Pick or drop files: accepted ones upload with progress, rejected ones raise the zone's error. */
export const WithFileList: Story = {
  render: function WithFileListStory(args) {
    const [files, setFiles] = useState<UploadingFile[]>([]);
    const [error, setError] = useState<string>();

    useEffect(() => {
      if (!files.some((entry) => entry.progress < 100)) return;
      const timer = setInterval(() => {
        setFiles((current) =>
          current.map((entry) => ({ ...entry, progress: Math.min(100, entry.progress + 12) })),
        );
      }, 300);
      return () => clearInterval(timer);
    }, [files]);

    return (
      <div className="flex flex-col gap-3">
        <Dropzone
          {...args}
          error={error}
          onFiles={(accepted, rejected) => {
            setError(
              rejected.length > 0
                ? `${rejected.map((file) => file.name).join(", ")} can’t be added. ${RULES}.`
                : undefined,
            );
            setFiles((current) => [
              ...current,
              ...accepted.map((file) => ({ id: crypto.randomUUID(), file, progress: 0 })),
            ]);
          }}
        />
        {files.length > 0 ? (
          <Stack gap="sm">
            {files.map((entry) => (
              <DropzoneFile
                key={entry.id}
                name={entry.file.name}
                size={entry.file.size}
                status={entry.progress < 100 ? "uploading" : "uploaded"}
                progress={entry.progress}
                onRemove={() =>
                  setFiles((current) => current.filter((item) => item.id !== entry.id))
                }
              />
            ))}
          </Stack>
        ) : null}
      </div>
    );
  },
};
