import type { Meta, StoryObj } from "@storybook/react-vite";
import { Download, PencilLine, X } from "lucide-react";
import { Asset, AssetAction, AssetImage, AssetVideo } from "../../src/components/asset";
import { CREATOR_PROFILE, photoUrl, SAMPLE_VIDEO_URL } from "../lib/pool-fixtures";

const [glossier, oura, nutramax] = CREATOR_PROFILE.portfolio;

const meta = {
  title: "Organisms/Asset",
  component: Asset,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Asset>;

export default meta;
type Story = StoryObj<typeof meta>;

function DownloadAction({ filename }: { filename: string }) {
  return (
    <AssetAction label="Download" asChild>
      <a href={SAMPLE_VIDEO_URL} download={filename}>
        <Download />
      </a>
    </AssetAction>
  );
}

/** Pool's files as its screens show them, each with the actions that screen gives it: Download on a creator's portfolio (creator-content.tsx), Rename in a campaign folder (campaign-folder.tsx), Rename and Remove on a submission being prepared (asset-upload-grid.tsx), and a photo. A long name is cut before its format. Actions show on hover or focus, and always on a touch screen; the play controls stay at rest until the video starts, then hide while it plays unless the pointer is on it. */
export const AllStates: Story = {
  args: { name: glossier.filename, children: null },
  render: () => (
    <div className="grid w-full max-w-5xl grid-cols-2 gap-3 sm:grid-cols-4">
      <Asset name={glossier.filename} actions={<DownloadAction filename={glossier.filename} />}>
        <AssetVideo src={SAMPLE_VIDEO_URL} poster={photoUrl(glossier.seed)} />
      </Asset>
      <Asset
        name="Oura - morning routine, final cut with captions v3.mp4"
        actions={
          <AssetAction label="Rename" onClick={() => {}}>
            <PencilLine />
          </AssetAction>
        }
      >
        <AssetVideo src={SAMPLE_VIDEO_URL} poster={photoUrl(oura.seed)} />
      </Asset>
      <Asset
        name={nutramax.filename.replace(".mp4", ".mov")}
        actions={
          <>
            <AssetAction label="Rename" onClick={() => {}}>
              <PencilLine />
            </AssetAction>
            <AssetAction label="Remove" onClick={() => {}}>
              <X />
            </AssetAction>
          </>
        }
      >
        <AssetVideo src={SAMPLE_VIDEO_URL} poster={photoUrl(nutramax.seed)} />
      </Asset>
      <Asset
        name="jade-rivera-headshot.jpg"
        actions={<DownloadAction filename="jade-rivera-headshot.jpg" />}
      >
        <AssetImage src={photoUrl(CREATOR_PROFILE.photoSeed)} />
      </Asset>
    </div>
  ),
};
