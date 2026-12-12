import type { Meta, StoryObj } from "@storybook/react";

import { RichTooltips } from "./rich-tooltips";

const meta = {
  title: "Catalog/Data/Rich tooltips",
  component: RichTooltips,
  tags: ["autodocs"],
} satisfies Meta<typeof RichTooltips>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
