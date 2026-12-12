import type { Meta, StoryObj } from "@storybook/react";

import { ImageSliders } from "./image-sliders";

const meta = {
  title: "Catalog/Data/Image sliders",
  component: ImageSliders,
  tags: ["autodocs"],
} satisfies Meta<typeof ImageSliders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
