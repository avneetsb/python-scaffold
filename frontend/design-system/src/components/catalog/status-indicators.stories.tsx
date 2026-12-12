import type { Meta, StoryObj } from "@storybook/react";

import { StatusIndicators } from "./status-indicators";

const meta = {
  title: "Catalog/Data/Status indicators",
  component: StatusIndicators,
  tags: ["autodocs"],
} satisfies Meta<typeof StatusIndicators>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
