import type { Meta, StoryObj } from "@storybook/react";

import { FlexboxContainers } from "./flexbox-containers";

const meta = {
  title: "Catalog/Data/Flexbox containers",
  component: FlexboxContainers,
  tags: ["autodocs"],
} satisfies Meta<typeof FlexboxContainers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { direction: "row", align: "center" },
};

export const Column: Story = {
  args: { direction: "column", align: "start" },
};

export const Unsupported: Story = {
  args: { direction: "diagonal", align: "middle" },
};

export const Light: Story = {
  args: { direction: "row", align: "center" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { direction: "row", align: "center" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
