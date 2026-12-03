import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Folder,
  FolderAction,
  FolderCover,
  FolderLink,
  FolderMeta,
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

const thumbs = (seeds: number[]) =>
  seeds.map((seed) => <img key={seed} src={photoUrl(seed, 240)} alt="" />);

const FOLDERS = [
  { title: "Morning ritual", meta: "No files yet", seeds: [] },
  { title: "First sip reaction", meta: "1 file · Nov 18", seeds: [12] },
  { title: "Unboxing", meta: "2 files · Nov 19", seeds: [5, 9] },
  { title: "Street interviews", meta: "3 files · Nov 21", seeds: [15, 22, 31] },
  { title: "Hero product", meta: "4 files · Nov 22", seeds: [33, 44, 47, 49] },
  { title: "Other files", meta: "11 files · Nov 24", seeds: [3, 8, 16, 25], more: 7 },
];

/** Every preview count a folder takes: empty, one to four thumbnails, and more files than fit. */
export const PreviewCounts: Story = {
  render: () => (
    <Grid min="sm">
      {FOLDERS.map(({ title, meta, seeds, more }) => (
        <Folder key={title}>
          <FolderCover more={more}>{thumbs(seeds)}</FolderCover>
          <FolderTitle>
            <FolderLink href="#folder" onClick={(event) => event.preventDefault()}>
              {title}
            </FolderLink>
          </FolderTitle>
          <FolderMeta>{meta}</FolderMeta>
        </Folder>
      ))}
    </Grid>
  ),
};

/** A campaign's folders on a client page: no thumbnails, a menu on each, and a name too long for the tile. */
export const WithMenu: Story = {
  render: () => (
    <Grid min="sm">
      {[
        "Northwind - Fall Launch",
        "Northwind - SOW 2 statement of work for the spring seeding wave",
      ].map((title) => (
        <Folder key={title}>
          <FolderCover />
          <FolderAction>
            <EditDeleteMenu />
          </FolderAction>
          <FolderTitle>
            <FolderLink href="#campaign" onClick={(event) => event.preventDefault()}>
              {title}
            </FolderLink>
          </FolderTitle>
          <FolderMeta>Nov 28, 2026</FolderMeta>
        </Folder>
      ))}
    </Grid>
  ),
};
