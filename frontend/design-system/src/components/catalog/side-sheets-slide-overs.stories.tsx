import type { Meta, StoryObj } from "@storybook/react";

import { SideSheetsSlideOvers } from "./side-sheets-slide-overs";

const meta = {
  title: "Catalog/Components/Side sheets/Slide-overs",
  component: SideSheetsSlideOvers,
  tags: ["autodocs"],
} satisfies Meta<typeof SideSheetsSlideOvers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
