import type { Meta, StoryObj } from "@storybook/react";

import { AspectRatioBoxes } from "./aspect-ratio-boxes";

const meta = {
  title: "Catalog/Data/Aspect ratio boxes",
  component: AspectRatioBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof AspectRatioBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
