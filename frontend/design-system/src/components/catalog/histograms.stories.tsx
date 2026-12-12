import type { Meta, StoryObj } from "@storybook/react";

import { Histograms } from "./histograms";

const meta = {
  title: "Catalog/Data/Histograms",
  component: Histograms,
  tags: ["autodocs"],
} satisfies Meta<typeof Histograms>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
