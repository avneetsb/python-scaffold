import type { Meta, StoryObj } from "@storybook/react";

import { StepperWizards } from "./stepper-wizards";

const meta = {
  title: "Catalog/Components/Stepper wizards",
  component: StepperWizards,
  tags: ["autodocs"],
} satisfies Meta<typeof StepperWizards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
