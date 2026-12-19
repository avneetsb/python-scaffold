import type { Meta, StoryObj } from "@storybook/react";

import { InteractiveCards } from "../presets/interactive-cards";

const meta = {
  title: "Catalog/Data/Interactive cards",
  component: InteractiveCards,
  tags: ["autodocs"],
} satisfies Meta<typeof InteractiveCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { title: "Quarterly report", summary: "Revenue and costs." },
};

export const Disabled: Story = {
  args: { title: "Quarterly report", summary: "Revenue and costs.", disabled: true },
};

export const Empty: Story = {
  args: { title: "Quarterly report", summary: "" },
};

export const Light: Story = {
  args: { title: "Quarterly report", summary: "Revenue and costs." },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { title: "Quarterly report", summary: "Revenue and costs." },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
