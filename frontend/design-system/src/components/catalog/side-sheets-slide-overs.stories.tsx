import type { Meta, StoryObj } from "@storybook/react";

import { SideSheetsSlideOvers } from "./side-sheets-slide-overs";

const meta = {
  title: "Catalog/Data/Side sheets/Slide-overs",
  component: SideSheetsSlideOvers,
  tags: ["autodocs"],
} satisfies Meta<typeof SideSheetsSlideOvers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
