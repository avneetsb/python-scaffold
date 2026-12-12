import type { Meta, StoryObj } from "@storybook/react";

import { DualListTransferBoxes } from "../presets/dual-list-transfer-boxes";

const meta = {
  title: "Catalog/Data/Dual-list transfer boxes",
  component: DualListTransferBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof DualListTransferBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { available: ["Reports", "Billing", "Audit"], selected: ["Dashboard"] },
};

export const Light: Story = {
  args: { available: ["Reports", "Billing", "Audit"], selected: ["Dashboard"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { available: ["Reports", "Billing", "Audit"], selected: ["Dashboard"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
