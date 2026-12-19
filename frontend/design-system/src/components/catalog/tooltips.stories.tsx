import type { Meta, StoryObj } from "@storybook/react";

import { Tooltips } from "./tooltips";

const meta = {
  title: "Catalog/Data/Tooltips",
  component: Tooltips,
  tags: ["autodocs"],
} satisfies Meta<typeof Tooltips>;

export default meta;

type Story = StoryObj<typeof meta>;

const THEME_ARGS = { text: "Saves the draft" };

export const Default: Story = {};
export const Empty: Story = {
  args: { text: "" },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Preview unavailable." },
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
