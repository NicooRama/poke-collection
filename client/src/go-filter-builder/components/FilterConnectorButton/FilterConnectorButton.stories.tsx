import type {Meta, StoryObj} from '@storybook/react';
import { FilterConnectorButton } from './FilterConnectorButton';

const meta: any = {
    title: 'FilterConnectorButton',
    component: FilterConnectorButton,
    tags: ['autodocs'],
} satisfies Meta<typeof FilterConnectorButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
    args: {
    },
};
