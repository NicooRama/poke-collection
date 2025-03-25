import type {Meta, StoryObj} from '@storybook/react';
import { PokemonEventList } from './PokemonEventList';

const meta: any = {
    title: 'PokemonEventList',
    component: PokemonEventList,
    tags: ['autodocs'],
} satisfies Meta<typeof PokemonEventList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
    args: {
    },
};
