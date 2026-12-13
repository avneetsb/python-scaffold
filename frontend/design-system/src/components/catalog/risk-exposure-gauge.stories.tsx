import type { Meta, StoryObj } from "@storybook/react";

import { RiskExposureGauge } from "./risk-exposure-gauge";

const meta = {
  title: "Catalog/Data/Risk exposure gauge",
  component: RiskExposureGauge,
  tags: ["autodocs"],
} satisfies Meta<typeof RiskExposureGauge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NearLimit: Story = {
  args: { exposureMinor: 85000 },
};

export const Breached: Story = {
  args: { exposureMinor: 105000 },
};

export const Light: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
