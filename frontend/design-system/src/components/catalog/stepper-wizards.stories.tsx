import type { Meta, StoryObj } from "@storybook/react";

import { StepperWizards } from "./stepper-wizards";

const meta = {
  title: "Catalog/Data/Stepper wizards",
  component: StepperWizards,
  tags: ["autodocs"],
} satisfies Meta<typeof StepperWizards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
