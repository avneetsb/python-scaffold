import type { Meta, StoryObj } from "@storybook/react";

import { FlexboxContainers } from "./flexbox-containers";

const meta = {
  title: "Catalog/Data/Flexbox containers",
  component: FlexboxContainers,
  tags: ["autodocs"],
} satisfies Meta<typeof FlexboxContainers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
