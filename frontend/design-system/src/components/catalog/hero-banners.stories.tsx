import type { Meta, StoryObj } from "@storybook/react";

import { HeroBanners } from "./hero-banners";

const meta = {
  title: "Catalog/Data/Hero banners",
  component: HeroBanners,
  tags: ["autodocs"],
} satisfies Meta<typeof HeroBanners>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { headline: "Trade smarter with a live journal", callToAction: "Open journal" },
};

export const Empty: Story = {
  args: { headline: "" },
};

export const Disabled: Story = {
  args: {
    headline: "Trade smarter with a live journal",
    callToAction: "Open journal",
    disabled: true,
  },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "The banner could not be loaded." },
};

export const Light: Story = {
  args: { headline: "Trade smarter with a live journal", callToAction: "Open journal" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { headline: "Trade smarter with a live journal", callToAction: "Open journal" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
