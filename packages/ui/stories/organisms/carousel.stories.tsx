import type { Meta, StoryObj } from "@storybook/react-vite";
import { Carousel, CarouselContent, CarouselItem } from "../../src/components/carousel";
import { PortfolioCarousel, PortfolioVideo } from "../lib/patterns";
import { CREATOR_PROFILE } from "../lib/pool-fixtures";

const { portfolio } = CREATOR_PROFILE;

const meta = {
  title: "Organisms/Carousel",
  component: Carousel,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Jade Rivera's portfolio as on her profile: the section title and count, previous and next as discs at the end of the title row, and whole videos per page, as many as the row has room for (2, 3 or 4 by the row's own width, not the screen's). Each video is an Asset: it plays in place, names its file and keeps Download a hover away. The arrow keys scroll too; Previous is disabled at the start. */
export const AllStates: Story = {
  render: () => (
    <div className="w-full max-w-5xl">
      <PortfolioCarousel portfolio={portfolio} />
    </div>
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
