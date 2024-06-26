import puppeteer from "puppeteer";
import {config} from "../core/config";
import {JSDOM} from 'jsdom';
import {createHTMLElement} from "./dom.utils";

export const initPuppeteer = async ({incognito} = {incognito: true}) => {
    const browser = await puppeteer.launch(
        {
            executablePath: config.chromePath,
            // headless: 'new',
            headless: false,
        });
    const context = incognito ? await browser.createIncognitoBrowserContext() : browser.defaultBrowserContext();
    const page = await context.newPage();
    const helper = decoratePupetterPage(page);
    return {browser, page, helper};
}


const dom = new JSDOM();

export const decoratePupetterPage = (page) => ({
    fillInputByName: async (name: string, value: string | number) => {
        return await page.type(`input[name="${name}"]`, value);
    },
    sleep: (ms: number) => {
        return new Promise(resolve => setTimeout(resolve, ms));
    },
    clickButtonByPropertyValue: async (property: string, value: string) => {
        return await page.click(`button[${property}="${value}"]`);
    },
    clickOnSubmit: async () => {
        return await page.click(`button[type="submit"]`);
    },
    clickById: async (id: string) => {
        return await page.$eval(`#${id}`, (b) => b.click());
    },
    getHTMLElement: async (selector: string) => {
        const elementHandler = await page.$(selector);
        const html = await page.evaluate((element) => {
            return element.innerHTML;
        }, elementHandler);
        return createHTMLElement(html);
    },
    getHTMLElements: async (selector: string) => {
        const elementHandlers = await page.$$(selector);
        const htmlElements = []
        for (let i = 0; i < elementHandlers.length; i++) {
            //@ts-ignore
            const html = await page.evaluate((element) => {
                return element.innerHTML;
            }, elementHandlers[i]);
            const htmlElement = dom.window.document.createElement('div');
            htmlElement.innerHTML = html;
            htmlElements.push(htmlElement)
        }
        return htmlElements;
    },
    isChecked: async (selector: string) => {
        return await page.$eval(selector, (element) => {
            const checked = element.getAttribute("checked")
            return checked === "";
        });
    },

    checkCheckBox: async (selector: string) => {
        return await page.$eval(selector, (element) => {
            const checked = element.getAttribute("checked")
            if (!checked) {
                (element as any).click();
            }
        });
    },

    selectOption: async (selector: string, value: string) => {
        return await page.$eval(selector, (element, value) => {
            const options = element.getElementsByTagName('option');
            for (let i = 0; i < options.length; i++) {
                const option = options[i];
                if (option.getAttribute('value') == value) {
                    option.click();
                }
            }
        }, value)
    },

    //TODO: testear
    clickByValue: async (selector: string,value: string) => {
        return await page.click(`${selector} [value="${value}"]`);
    },

    waitForNavigation: async () => {
        return await page.waitForNavigation();
    },

    uncheckBox: async (selector: string) => {
        return await page.$eval(selector, (element) => {
            const checked = element.getAttribute("checked")
            if (checked === "" || checked === 'checked') {
                (element as any).click();
            }
        });
    },
    //@ts-ignore
    uncheckCheckboxes: async (selector: string) => {
        return await page.$$eval(selector, elements => {
            [...elements].forEach((element) => {
                const checked = element.getAttribute("checked")
                if (checked === "") {
                    (element as any).click();
                }
            })
        });
    }
});
