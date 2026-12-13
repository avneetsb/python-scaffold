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
  args: { steps: ["Details", "Review", "Confirm"], defaultStep: 1 },
};

export const Invalid: Story = {
  args: { steps: ["Details", "Review", "Confirm"], defaultStep: 1, invalid: true },
};

export const Empty: Story = {
  args: { steps: [] },
};

export const Loading: Story = {
  args: { loading: true },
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
