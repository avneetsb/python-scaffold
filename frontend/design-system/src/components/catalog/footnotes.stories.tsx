import type { Meta, StoryObj } from "@storybook/react";

import { Footnotes } from "./footnotes";

const meta = {
  title: "Catalog/Data/Footnotes",
  component: Footnotes,
  tags: ["autodocs"],
} satisfies Meta<typeof Footnotes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
