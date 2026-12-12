import type { Meta, StoryObj } from "@storybook/react";

import { Timelines } from "./timelines";

const meta = {
  title: "Catalog/Data/Timelines",
  component: Timelines,
  tags: ["autodocs"],
} satisfies Meta<typeof Timelines>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
