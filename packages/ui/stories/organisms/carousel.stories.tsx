import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../src/components/carousel";
import { PortfolioVideo } from "../lib/patterns";
import { CREATOR_PROFILE } from "../lib/pool-fixtures";

const { portfolio } = CREATOR_PROFILE;

const meta = {
  title: "Organisms/Carousel",
  component: Carousel,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Jade Rivera's portfolio as on her profile: the section title and count, previous and next as discs at the end of the row, and the videos as rounded frames with a play disc that fills with ink on hover. The arrow keys scroll too; Previous is disabled at the start. */
export const AllStates: Story = {
  render: () => (
    <Carousel
      className="flex w-full max-w-5xl flex-col gap-5"
      opts={{ align: "start", slidesToScroll: "auto" }}
    >
      <div className="flex items-center gap-3">
        <h2 className="text-title-sm">
          Portfolio
          <span className="ms-[0.22em] text-foreground/30 tabular-nums">{portfolio.length}</span>
        </h2>
        <div className="ml-auto flex items-center gap-2">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </div>
      <CarouselContent>
        {[...portfolio, ...portfolio].map((video, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the fixture is repeated to overflow the row
          <CarouselItem key={`${video.id}-${index}`} className="basis-auto">
            <PortfolioVideo video={video} className="w-56" />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  ),
};

/** Without controls the row scrolls by drag, wheel or the arrow keys. */
export const WithoutControls: Story = {
  render: () => (
    <Carousel className="w-full max-w-5xl" opts={{ align: "start", slidesToScroll: "auto" }}>
      <CarouselContent>
        {portfolio.map((video) => (
          <CarouselItem key={video.id} className="basis-auto">
            <PortfolioVideo video={video} className="w-56" />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  ),
};
