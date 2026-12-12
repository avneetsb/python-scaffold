import type { Meta, StoryObj } from "@storybook/react";

import { Cards } from "../presets/cards";

const meta = {
  title: "Catalog/Data/Cards",
  component: Cards,
  tags: ["autodocs"],
} satisfies Meta<typeof Cards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "Roadmap",
    body: "Q3 plan for the platform team.",
    footer: <button type="button">Open</button>,
  },
};

export const Empty: Story = {
  args: { title: "Draft", body: "" },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Error: Story = {
  args: { error: "The summary could not be loaded." },
};

export const Light: Story = {
  args: {
    title: "Roadmap",
    body: "Q3 plan for the platform team.",
    footer: <button type="button">Open</button>,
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
    title: "Roadmap",
    body: "Q3 plan for the platform team.",
    footer: <button type="button">Open</button>,
  },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
