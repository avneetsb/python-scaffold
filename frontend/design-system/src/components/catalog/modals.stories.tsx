import type { Meta, StoryObj } from "@storybook/react";

import { Modals } from "./modals";

const meta = {
  title: "Catalog/Data/Modals",
  component: Modals,
  tags: ["autodocs"],
} satisfies Meta<typeof Modals>;

export default meta;

type Story = StoryObj<typeof meta>;

const THEME_ARGS = {
  defaultOpen: true,
  title: "Confirm changes",
  children: "Review the changes before saving.",
};

export const Default: Story = {};
export const Empty: Story = {
  args: { defaultOpen: true, children: null },
};

export const Loading: Story = {
  args: { defaultOpen: true, loading: true },
};

export const ErrorState: Story = {
  args: { defaultOpen: true, error: "Could not load the details." },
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
