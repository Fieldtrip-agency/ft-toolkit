import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileName } from "../../src/components/file-name";

const meta = {
  title: "Atoms/FileName",
  component: FileName,
  args: { name: "Glossier - Balm Dotcom hook.mp4" },
} satisfies Meta<typeof FileName>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Files from Pool and Proof in a narrow column: a long name is cut before its format, a short one is whole, and a name with no format ("README") or a long tail (".final-version") is cut at its end. */
export const AllStates: Story = {
  render: () => (
    <div className="flex w-56 flex-col gap-2 text-sm font-medium">
      <FileName name="Glossier - Balm Dotcom hook.mp4" />
      <FileName name="Oura - morning routine, final cut with captions v3.mov" />
      <FileName name="brief.pdf" />
      <FileName name="Nutramax custom rules for supplements copy.docx" />
      <FileName name="README" />
      <FileName name="Liquid Death taste test.final-version" />
    </div>
  ),
};
