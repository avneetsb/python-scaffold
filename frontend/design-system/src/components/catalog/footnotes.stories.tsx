import type { Meta, StoryObj } from "@storybook/react";

import { Footnotes } from "./footnotes";

const meta = {
  title: "Catalog/Components/Footnotes",
  component: Footnotes,
  tags: ["autodocs"],
} satisfies Meta<typeof Footnotes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
