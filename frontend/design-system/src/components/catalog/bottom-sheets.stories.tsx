import type { Meta, StoryObj } from "@storybook/react";

import { BottomSheets } from "./bottom-sheets";

const meta = {
  title: "Catalog/Data/Bottom sheets",
  component: BottomSheets,
  tags: ["autodocs"],
} satisfies Meta<typeof BottomSheets>;

export default meta;

type Story = StoryObj<typeof meta>;

const THEME_ARGS = {
  defaultOpen: true,
  title: "Options",
  children: "Choose a view for this list.",
};

export const Default: Story = {};
export const Empty: Story = {
  args: { defaultOpen: true, children: null },
};

export const Loading: Story = {
  args: { defaultOpen: true, loading: true },
};

export const ErrorState: Story = {
  args: { defaultOpen: true, error: "Options unavailable." },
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
