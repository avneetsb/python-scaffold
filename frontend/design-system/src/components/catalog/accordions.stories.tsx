import type { Meta, StoryObj } from "@storybook/react";

import { Accordions } from "./accordions";

const meta = {
  title: "Catalog/Data/Accordions",
  component: Accordions,
  tags: ["autodocs"],
} satisfies Meta<typeof Accordions>;

export default meta;

type Story = StoryObj<typeof meta>;

const SECTIONS = [
  { id: "shipping", title: "Shipping", content: "Orders leave the warehouse within two days." },
  { id: "returns", title: "Returns", content: "Returns are accepted for thirty days." },
  {
    id: "warranty",
    title: "Warranty",
    content: "Parts are covered for two years.",
    disabled: true,
  },
];

export const Default: Story = {
  args: { items: SECTIONS, defaultOpen: ["shipping"] },
};

export const MultipleOpen: Story = {
  args: { items: SECTIONS, allowMultiple: true, defaultOpen: ["shipping", "returns"] },
};

export const Empty: Story = {
  args: { items: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Failed: Story = {
  args: { error: "Sections could not be loaded." },
};

export const Light: Story = {
  args: { items: SECTIONS, defaultOpen: ["shipping"] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { items: SECTIONS, defaultOpen: ["shipping"] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
