import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Folder,
  FolderAction,
  FolderHeader,
  FolderLink,
  FolderMeta,
  FolderPreview,
  FolderTitle,
} from "../../src/components/folder";
import { Grid } from "../../src/components/layout";
import { EditDeleteMenu } from "../lib/pool-display";
import { photoUrl } from "../lib/pool-fixtures";

const meta = {
  title: "Molecules/Folder",
  component: Folder,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Folder>;

export default meta;
type Story = StoryObj<typeof meta>;

const preventNavigation = (event: { preventDefault: () => void }) => event.preventDefault();

const MEDIA_FOLDERS = [
  { title: "Morning ritual", meta: "No files yet", seeds: [] },
  { title: "First sip reaction", meta: "1 file · Nov 18", seeds: [12] },
  { title: "Unboxing", meta: "2 files · Nov 19", seeds: [5, 9] },
  { title: "Street interviews", meta: "3 files · Nov 21", seeds: [15, 22, 31] },
  { title: "Hero product", meta: "4 files · Nov 22", seeds: [33, 44, 47, 49] },
  { title: "Other files", meta: "11 files · Nov 24", seeds: [3, 8, 16, 25], more: 7 },
];

/** A brief's files: every preview count, empty to more files than fit. */
export const MediaFolders: Story = {
  render: () => (
    <Grid min="sm">
      {MEDIA_FOLDERS.map(({ title, meta, seeds, more }) => (
        <Folder key={title}>
          <FolderPreview more={more}>
            {seeds.map((seed) => (
              <img key={seed} src={photoUrl(seed, 320)} alt="" />
            ))}
          </FolderPreview>
          <FolderHeader>
            <FolderTitle>
              <FolderLink href="#folder" onClick={preventNavigation}>
                {title}
              </FolderLink>
            </FolderTitle>
            <FolderMeta>{meta}</FolderMeta>
          </FolderHeader>
        </Folder>
      ))}
    </Grid>
  ),
};

/** A client's campaigns: compact tiles with no preview, a menu on each, one name too long for the tile. */
export const PlainFolders: Story = {
  render: () => (
    <Grid min="sm">
      {[
        { title: "Northwind - Fall Launch", meta: "Nov 10, 2026" },
        { title: "Northwind - SOW 2", meta: "Nov 28, 2026" },
        {
          title: "Northwind - Spring seeding wave for the new cold brew line",
          meta: "Dec 2, 2026",
        },
      ].map(({ title, meta }) => (
        <Folder key={title}>
          <FolderHeader className="pr-8">
            <FolderTitle>
              <FolderLink href="#campaign" onClick={preventNavigation}>
                {title}
              </FolderLink>
            </FolderTitle>
            <FolderMeta>{meta}</FolderMeta>
          </FolderHeader>
          <FolderAction>
            <EditDeleteMenu />
          </FolderAction>
        </Folder>
      ))}
    </Grid>
  ),
};
