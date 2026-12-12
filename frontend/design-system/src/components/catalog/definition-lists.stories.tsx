import type { Meta, StoryObj } from "@storybook/react";

import { DefinitionLists } from "../presets/definition-lists";

const meta = {
  title: "Catalog/Data/Definition lists",
  component: DefinitionLists,
  tags: ["autodocs"],
} satisfies Meta<typeof DefinitionLists>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    terms: [
      { term: "Quorum", definition: "The minimum number of members needed to vote." },
      { term: "Proxy", definition: null },
    ],
  },
};

export const Empty: Story = {
  args: { terms: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Error: Story = {
  args: { error: "The glossary is unavailable." },
};

export const Light: Story = {
  args: {
    terms: [
      { term: "Quorum", definition: "The minimum number of members needed to vote." },
      { term: "Proxy", definition: null },
    ],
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
    terms: [
      { term: "Quorum", definition: "The minimum number of members needed to vote." },
      { term: "Proxy", definition: null },
    ],
  },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
