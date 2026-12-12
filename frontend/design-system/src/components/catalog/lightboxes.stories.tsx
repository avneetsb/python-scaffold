import type { Meta, StoryObj } from "@storybook/react";

import { Lightboxes } from "./lightboxes";

const meta = {
  title: "Catalog/Data/Lightboxes",
  component: Lightboxes,
  tags: ["autodocs"],
} satisfies Meta<typeof Lightboxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
