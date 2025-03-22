import moment from 'moment';
import 'moment/locale/es';

// Set default locale to Spanish
moment.locale('es', {
    months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    weekdays: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
    weekdaysShort: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
    weekdaysMin: ['do', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá'],
    longDateFormat: {
        LT: 'HH:mm',
        LTS: 'HH:mm:ss',
        L: 'DD/MM/YYYY',
        LL: 'D [de] MMMM [de] YYYY',
        LLL: 'D [de] MMMM [de] YYYY [a las] HH:mm',
        LLLL: 'dddd, D [de] MMMM [de] YYYY [a las] HH:mm',
    },
    meridiemParse: /am|pm/,
    meridiemHour: function (hour: number, minute: number) {
        if (hour < 12) {
            return hour === 0 ? 12 : hour;
        }
        return hour - 12;
    },
    meridiem: function (hour: number, minute: number) {
        if (hour < 12) {
            return 'am';
        }
        return 'pm';
    },
});

export default moment;