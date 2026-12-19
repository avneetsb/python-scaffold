import type { Meta, StoryObj } from "@storybook/react";

import { SideSheetsSlideOvers } from "./side-sheets-slide-overs";

const meta = {
  title: "Catalog/Data/Side sheets/Slide-overs",
  component: SideSheetsSlideOvers,
  tags: ["autodocs"],
} satisfies Meta<typeof SideSheetsSlideOvers>;

export default meta;

type Story = StoryObj<typeof meta>;

const THEME_ARGS = {
  defaultOpen: true,
  title: "Details",
  children: "Account summary and recent activity.",
};

export const Default: Story = {};
export const Left: Story = {
  args: { side: "left" },
};

export const Empty: Story = {
  args: { defaultOpen: true, children: null },
};

export const Loading: Story = {
  args: { defaultOpen: true, loading: true },
};

export const ErrorState: Story = {
  args: { defaultOpen: true, error: "Details unavailable." },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Light: Story = {
  args: THEME_ARGS,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: THEME_ARGS,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
