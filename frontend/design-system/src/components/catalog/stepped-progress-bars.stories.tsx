import type { Meta, StoryObj } from "@storybook/react";

import { SteppedProgressBars } from "./stepped-progress-bars";

const meta = {
  title: "Catalog/Data/Stepped progress bars",
  component: SteppedProgressBars,
  tags: ["autodocs"],
} satisfies Meta<typeof SteppedProgressBars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
