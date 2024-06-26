import jsdom, {JSDOM} from 'jsdom';

export const createVirtualDom = (html: string) => {
    const {JSDOM} = jsdom;
    const virtualConsole = new jsdom.VirtualConsole();
    virtualConsole.on("error", () => {
        // No-op to skip console errors.
    });
    return new JSDOM(html, {virtualConsole});
}
const dom  = new JSDOM();

type ElementType = HTMLElement | Element;

export const createDocument = (html: string) => {
    return createVirtualDom(html).window.document;
}

export const createHTMLElement = (html: string) => {
    const htmlElement = dom.window.document.createElement('div');
    htmlElement.innerHTML = html;
    return htmlElement;
}

export const getContentByMetaProp = (element: ElementType, propName: string, propValue: string) => {
    return element.querySelector(`meta[${propName}="${propValue}"]`).getAttribute('content')
}

export const getLabel = (element: ElementType) => {
    return element.getElementsByTagName('label')[0];
}

export const selectorByName = (tag: string, name: string) => {
    return `${tag}[name="${name}"]`;
}

export const getInput = (element: ElementType) => {
    return element.getElementsByTagName('input')[0];
}

export const getInputValue = (element: ElementType) => {
    return getInput(element).getAttribute('value');
}

export const getValue = (element: ElementType) => {
    return element.getAttribute('value');
}

export const getLabelText = (element: ElementType) => {
    return innerHTML(getLabel(element));
}

export const innerHTML = (element: ElementType) => {
    return element.innerHTML.trim();
}

export const getTextOptionsWithValues = (element: ElementType): {text: string, value: string}[] => {
    return [...element.getElementsByTagName('option')]
        .filter(option => {
            const value = option.getAttribute('value');
            return value && value !== '';
        })
        .map(option => ({
            text: option.textContent.trim(),
            value: option.getAttribute('value'),
        }));
}

export const textContent = (element: ElementType, selector?: string) => {
    if(!selector) {
        return element.textContent.trim();
    }
    return element.querySelector(selector).textContent.trim();
}

export const getLink = (element: ElementType, selector?: string) => {
    if(!selector) {
        return element.getAttribute('href');
    }
    return element.querySelector(selector).getAttribute('href');
}

export const getIdFromLink = (element: ElementType, selector?: string): string => {
    const link = getLink(element, selector);
    return link.split('/').pop();
}

export const getUrlImage = (element: ElementType, selector?: string) => {
    if(!selector) {
        return getSrc(element);
    }
    return getSrc(element.querySelector(selector));
}

export const getSrc = (element: ElementType) => {
    return element.getAttribute('src');
}
