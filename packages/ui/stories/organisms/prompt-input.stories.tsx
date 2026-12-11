import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText, FileVideo, Paperclip } from "lucide-react";
import { useState } from "react";
import { Chip } from "../../src/components/chip";
import { FileName } from "../../src/components/file-name";
import { IconButton } from "../../src/components/icon-button";
import {
  PromptInput,
  PromptInputAttachments,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "../../src/components/prompt-input";
import { CLIENT, HOLIDAY_VIDEO_RUN } from "../lib/proof-agent-fixtures";

const meta = {
  title: "Organisms/PromptInput",
  component: PromptInput,
  parameters: { layout: "padded" },
} satisfies Meta<typeof PromptInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A question to an agent: Enter sends, Shift+Enter breaks the line; the arrow waits for text. */
export const Chat: Story = {
  render: function ChatStory() {
    const [value, setValue] = useState("");
    return (
      <PromptInput className="max-w-2xl" onSubmit={(event) => event.preventDefault()}>
        <PromptInputTextarea
          aria-label="Ask about this video"
          placeholder="Ask about this video…"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <PromptInputFooter>
          <PromptInputTools>
            <IconButton label="Attach a file" variant="ghost">
              <Paperclip />
            </IconButton>
          </PromptInputTools>
          <PromptInputSubmit disabled={value.trim() === ""} />
        </PromptInputFooter>
      </PromptInput>
    );
  },
};

/** While the agent answers, the send button stops it. */
export const Running: Story = {
  render: () => (
    <PromptInput className="max-w-2xl" onSubmit={(event) => event.preventDefault()}>
      <PromptInputTextarea
        aria-label="Ask about this video"
        defaultValue="Why is the disclaimer unsure?"
      />
      <PromptInputFooter>
        <PromptInputTools>
          <IconButton label="Attach a file" variant="ghost">
            <Paperclip />
          </IconButton>
        </PromptInputTools>
        <PromptInputSubmit status="running" />
      </PromptInputFooter>
    </PromptInput>
  ),
};

const ATTACHED = [
  { name: HOLIDAY_VIDEO_RUN.assetLabel, icon: <FileVideo /> },
  { name: `${CLIENT.name} brand voice guidelines 2026.pdf`, icon: <FileText /> },
];

/** Files attached to a question wait above the text as removable Chips. */
export const Attachments: Story = {
  render: function AttachmentsStory() {
    const [attached, setAttached] = useState(ATTACHED);
    return (
      <PromptInput className="max-w-2xl" onSubmit={(event) => event.preventDefault()}>
        <PromptInputAttachments>
          {attached.map((file) => (
            <Chip
              key={file.name}
              size="sm"
              icon={file.icon}
              removeLabel={`Remove ${file.name}`}
              onRemove={() => setAttached(attached.filter((item) => item.name !== file.name))}
            >
              <FileName name={file.name} />
            </Chip>
          ))}
        </PromptInputAttachments>
        <PromptInputTextarea
          aria-label="Ask about these files"
          defaultValue="Does the video follow the brand voice guidelines?"
        />
        <PromptInputFooter>
          <PromptInputTools>
            <IconButton label="Attach a file" variant="ghost">
              <Paperclip />
            </IconButton>
          </PromptInputTools>
          <PromptInputSubmit />
        </PromptInputFooter>
      </PromptInput>
    );
  },
};
