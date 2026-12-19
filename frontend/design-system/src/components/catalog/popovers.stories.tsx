import type { Meta, StoryObj } from "@storybook/react";

import { Popovers } from "./popovers";

const meta = {
  title: "Catalog/Data/Popovers",
  component: Popovers,
  tags: ["autodocs"],
} satisfies Meta<typeof Popovers>;

export default meta;

type Story = StoryObj<typeof meta>;

const THEME_ARGS = {
  defaultOpen: true,
  trigger: "Show details",
  children: "Charged on each trade.",
};

export const Default: Story = {};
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
