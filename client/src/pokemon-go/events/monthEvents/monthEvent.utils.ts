import {MonthEvent} from "./monthEvent.interface";
import moment from 'moment';

export const emptyFeatureHour = () => ({
    name: '',
    startDate: new Date(),
    endDate: new Date(),
    pokemons: [],
    bonusType: '',
})

export const emptyLegendaryHour = () => ({
    name: '',
    startDate: new Date(),
    endDate: new Date(),
    pokemons: [],
});

export const renderFeaturedHourBonus = (bonusType: string) => {
    switch (bonusType) {
        case 'exp':
            return 'Experiencia x2';
        case 'evolution':
            return 'Experiencia al evolucionar x2';
        case 'stardust':
            return 'Polvo estelar x2';
        case 'candy':
            return 'Caramelos x2';
        default:
            return '';
    }
}

export const monthEventTitle = (monthEvent: MonthEvent) => {
    return `${moment().month(monthEvent.month).format('MMMM')} ${monthEvent.year}`;
}
