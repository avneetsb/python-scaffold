import type { Meta, StoryObj } from "@storybook/react";

import { Snackbars } from "../presets/snackbars";

const meta = {
  title: "Catalog/Data/Snackbars",
  component: Snackbars,
  tags: ["autodocs"],
} satisfies Meta<typeof Snackbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { message: "Message sent", timeoutMs: 60000 },
};

export const Empty: Story = {
  args: { message: "" },
};

export const Light: Story = {
  args: { message: "Message sent", timeoutMs: 60000 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { message: "Message sent", timeoutMs: 60000 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
