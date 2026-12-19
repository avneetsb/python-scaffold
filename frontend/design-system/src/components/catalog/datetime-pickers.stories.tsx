import type { Meta, StoryObj } from "@storybook/react";

import { DatetimePickers } from "../presets/datetime-pickers";

const meta = {
  title: "Catalog/Data/Datetime pickers",
  component: DatetimePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof DatetimePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Appointment" },
};

export const Light: Story = {
  args: { label: "Appointment" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Appointment" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
