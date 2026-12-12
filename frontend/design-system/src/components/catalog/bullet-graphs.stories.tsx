import type { Meta, StoryObj } from "@storybook/react";

import { BulletGraphs } from "./bullet-graphs";

const meta = {
  title: "Catalog/Data/Bullet graphs",
  component: BulletGraphs,
  tags: ["autodocs"],
} satisfies Meta<typeof BulletGraphs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
