import type { Meta, StoryObj } from "@storybook/react";

import { FormSections } from "./form-sections";

const meta = {
  title: "Catalog/Data/Form sections",
  component: FormSections,
  tags: ["autodocs"],
} satisfies Meta<typeof FormSections>;

export default meta;

type Story = StoryObj<typeof meta>;

const CONTACT_FIELDS = (
  <>
    <input aria-label="Name" />
    <input aria-label="Email" />
  </>
);

export const Default: Story = {
  args: {
    title: "Contact",
    required: ["name", "email"],
    values: { name: "Ada", email: "" },
    children: CONTACT_FIELDS,
  },
};

export const Complete: Story = {
  args: {
    title: "Contact",
    required: ["name", "email"],
    values: { name: "Ada", email: "ada@example.com" },
    children: CONTACT_FIELDS,
  },
};

export const Empty: Story = {
  args: { title: "Contact", required: ["name", "email"], values: {} },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "The section could not be loaded." },
};

export const Light: Story = {
  args: {
    title: "Contact",
    required: ["name", "email"],
    values: { name: "Ada", email: "" },
    children: CONTACT_FIELDS,
  },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: {
    title: "Contact",
    required: ["name", "email"],
    values: { name: "Ada", email: "" },
    children: CONTACT_FIELDS,
  },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
