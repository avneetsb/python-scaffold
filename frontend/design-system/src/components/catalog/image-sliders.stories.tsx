import type { Meta, StoryObj } from "@storybook/react";

import { ImageSliders } from "./image-sliders";

const meta = {
  title: "Catalog/Components/Image sliders",
  component: ImageSliders,
  tags: ["autodocs"],
} satisfies Meta<typeof ImageSliders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
