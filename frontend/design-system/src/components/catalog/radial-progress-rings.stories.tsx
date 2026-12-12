import type { Meta, StoryObj } from "@storybook/react";

import { RadialProgressRings } from "./radial-progress-rings";

const meta = {
  title: "Catalog/Data/Radial progress rings",
  component: RadialProgressRings,
  tags: ["autodocs"],
} satisfies Meta<typeof RadialProgressRings>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
