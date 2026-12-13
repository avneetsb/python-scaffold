import type { Meta, StoryObj } from "@storybook/react";

import { RebasedInstrumentComparison } from "./rebased-instrument-comparison";

const meta = {
  title: "Catalog/Data/Rebased instrument comparison",
  component: RebasedInstrumentComparison,
  tags: ["autodocs"],
} satisfies Meta<typeof RebasedInstrumentComparison>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoBaseValue: Story = {
  args: { labels: ["Jan", "Feb", "Mar"], series: [{ name: "Fund A", closes: [null, 5200, 4800] }] },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
