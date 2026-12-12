import type { Meta, StoryObj } from "@storybook/react";

import { ProgressBars } from "./progress-bars";

const meta = {
  title: "Catalog/Data/Progress bars",
  component: ProgressBars,
  tags: ["autodocs"],
} satisfies Meta<typeof ProgressBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
