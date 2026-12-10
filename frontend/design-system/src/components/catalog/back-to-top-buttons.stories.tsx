import type { Meta, StoryObj } from "@storybook/react";

import { BackToTopButtons } from "./back-to-top-buttons";

const meta = {
  title: "Catalog/Components/Back to top buttons",
  component: BackToTopButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof BackToTopButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
