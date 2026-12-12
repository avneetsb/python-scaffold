import type { Meta, StoryObj } from "@storybook/react";

import { AnchorLinks } from "./anchor-links";

const meta = {
  title: "Catalog/Data/Anchor links",
  component: AnchorLinks,
  tags: ["autodocs"],
} satisfies Meta<typeof AnchorLinks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
