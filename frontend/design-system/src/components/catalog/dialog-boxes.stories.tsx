import type { Meta, StoryObj } from "@storybook/react";

import { DialogBoxes } from "./dialog-boxes";

const meta = {
  title: "Catalog/Data/Dialog boxes",
  component: DialogBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof DialogBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

const THEME_ARGS = { title: "Save changes?", message: "Your edits are not saved yet." };

export const Default: Story = {};
export const Empty: Story = {
  args: { message: null },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Save failed. Try again." },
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
