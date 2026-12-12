import type { Meta, StoryObj } from "@storybook/react";

import { ErrorPages } from "../presets/error-pages";

const meta = {
  title: "Catalog/Data/Error pages (404/500)",
  component: ErrorPages,
  tags: ["autodocs"],
} satisfies Meta<typeof ErrorPages>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NotFound: Story = {
  args: {
    code: 404,
    message: "We could not find that page. Check the address or go back to the start.",
  },
};

export const ServerError: Story = {
  args: { code: 500, message: "Something went wrong on our side.", onRetry: () => undefined },
};

export const NoDetails: Story = {
  args: { code: 500, message: "" },
};

export const Light: Story = {
  args: { code: 500, message: "Something went wrong on our side.", onRetry: () => undefined },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { code: 500, message: "Something went wrong on our side.", onRetry: () => undefined },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
