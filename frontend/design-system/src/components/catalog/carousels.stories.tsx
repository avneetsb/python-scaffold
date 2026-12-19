import type { Meta, StoryObj } from "@storybook/react";

import { Carousels } from "./carousels";

const meta = {
  title: "Catalog/Data/Carousels",
  component: Carousels,
  tags: ["autodocs"],
} satisfies Meta<typeof Carousels>;

export default meta;

type Story = StoryObj<typeof meta>;

const SLIDES = [
  "Spring catalogue is live",
  "Free returns through June",
  "Loyalty points double on Fridays",
];

export const Default: Story = {
  args: { slides: SLIDES, label: "Promotions" },
};

export const Empty: Story = {
  args: { slides: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Failed: Story = {
  args: { error: "Promotions could not be loaded." },
};

export const Disabled: Story = {
  args: { slides: SLIDES, label: "Promotions", disabled: true },
};

export const Light: Story = {
  args: { slides: SLIDES, label: "Promotions" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { slides: SLIDES, label: "Promotions" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
