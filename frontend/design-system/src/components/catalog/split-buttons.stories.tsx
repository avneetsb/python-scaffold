import type { Meta, StoryObj } from "@storybook/react";

import { SplitButtons } from "./split-buttons";

const meta = {
  title: "Catalog/Data/Split buttons",
  component: SplitButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof SplitButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
