import type { Meta, StoryObj } from "@storybook/react";

import { StickyHeaders } from "./sticky-headers";

const meta = {
  title: "Catalog/Data/Sticky headers",
  component: StickyHeaders,
  tags: ["autodocs"],
} satisfies Meta<typeof StickyHeaders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
