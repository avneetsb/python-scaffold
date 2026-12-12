import type { Meta, StoryObj } from "@storybook/react";

import { Checkboxes } from "./checkboxes";

const meta = {
  title: "Catalog/Data/Checkboxes",
  component: Checkboxes,
  tags: ["autodocs"],
} satisfies Meta<typeof Checkboxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
