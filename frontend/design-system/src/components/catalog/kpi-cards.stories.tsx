import type { Meta, StoryObj } from "@storybook/react";

import { KPICards } from "../presets/kpi-cards";

const meta = {
  title: "Catalog/Data/KPI cards",
  component: KPICards,
  tags: ["autodocs"],
} satisfies Meta<typeof KPICards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Revenue", value: 1200, previous: 1000 },
};

export const Down: Story = {
  args: { label: "Churn", value: 800, previous: 1000 },
};

export const Empty: Story = {
  args: { label: "Revenue", value: null },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Error: Story = {
  args: { error: "Revenue is unavailable." },
};

export const Light: Story = {
  args: { label: "Revenue", value: 1200, previous: 1000 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Revenue", value: 1200, previous: 1000 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
