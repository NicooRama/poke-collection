import '@consus/react-ui/styles.css';
import '@consus/react-forms/styles.css';
import './index.css';
import App from './App';
import {BrowserRouter} from "react-router-dom";
import Modal from 'react-modal';
import { createRoot } from 'react-dom/client';
import React from "react";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import Backend from 'i18next-http-backend';
import {lang} from "./core/config";
import {basename} from "./basename";
import {AuthProvider} from "./authentication/AuthProvider";

Modal.setAppElement('#root');
const domNode: any = document.getElementById('root');

i18n
    .use(Backend)
    .use(initReactI18next) // passes i18n down to react-i18next
    .init({
        backend: {
            loadPath: `${basename}/locales/{{lng}}/{{ns}}.json`,
        },
        // the translations
        // (tip move them in a JSON file and import them,
        // or even better, manage them via a UI: https://react.i18next.com/guides/multiple-translation-files#manage-your-translations-with-a-management-gui)
        lng: lang, // if you're using a language detector, do not define the lng option
        fallbackLng: "en",

        interpolation: {
            escapeValue: false // react already safes from xss => https://www.i18next.com/translation-function/interpolation#unescape
        }
    });

const root = createRoot(domNode);

root.render(
    <BrowserRouter basename={basename}>
        <AuthProvider>
            <App />
        </AuthProvider>
    </BrowserRouter>
);
