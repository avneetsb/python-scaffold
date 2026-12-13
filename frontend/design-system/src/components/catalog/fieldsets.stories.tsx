import type { Meta, StoryObj } from "@storybook/react";

import { Fieldsets } from "./fieldsets";

const meta = {
  title: "Catalog/Data/Fieldsets",
  component: Fieldsets,
  tags: ["autodocs"],
} satisfies Meta<typeof Fieldsets>;

export default meta;

type Story = StoryObj<typeof meta>;

const ADDRESS_FIELDS = (
  <>
    <input aria-label="Street" />
    <input aria-label="City" />
  </>
);

export const Default: Story = {
  args: { legend: "Shipping address", children: ADDRESS_FIELDS },
};

export const Disabled: Story = {
  args: { legend: "Shipping address", children: ADDRESS_FIELDS, disabled: true },
};

export const Empty: Story = {
  args: { legend: "Shipping address", children: null },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "The address fields could not be loaded." },
};

export const Light: Story = {
  args: { legend: "Shipping address", children: ADDRESS_FIELDS },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { legend: "Shipping address", children: ADDRESS_FIELDS },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
