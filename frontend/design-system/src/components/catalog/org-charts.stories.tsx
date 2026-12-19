import type { Meta, StoryObj } from "@storybook/react";

import { OrgCharts } from "./org-charts";

const meta = {
  title: "Catalog/Data/Org charts",
  component: OrgCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof OrgCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    members: [
      { name: "Ada", manager: null },
      { name: "Bo", manager: "Ada" },
      { name: "Cy", manager: "Ada" },
      { name: "Di", manager: "Bo" },
    ],
  },
};

export const Empty: Story = {};

export const Loading: Story = {
  args: { ...Default.args, loading: true },
};

export const ErrorState: Story = {
  args: { ...Default.args, error: "Data unavailable" },
};

export const Light: Story = {
  args: { ...Default.args },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { ...Default.args },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
