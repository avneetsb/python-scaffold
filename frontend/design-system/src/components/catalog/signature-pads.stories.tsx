import type { Meta, StoryObj } from "@storybook/react";

import { SignaturePads } from "./signature-pads";

const meta = {
  title: "Catalog/Components/Signature pads",
  component: SignaturePads,
  tags: ["autodocs"],
} satisfies Meta<typeof SignaturePads>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
