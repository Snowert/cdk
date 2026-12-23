import { Injector, Renderer2 } from '@angular/core';
import { NgDocPageProcessor, NgDocProcessorOptions } from '@ng-doc/app/interfaces';
import { ColorCodeComponent } from './color-code';

const HEX_COLOR_PATTERN: RegExp =
  /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

const FUNC_COLOR_PATTERN: RegExp =
  /^(?:rgba?|hsla?)\(\s*\d+(?:\.\d+)?(?:\s*%|\s*deg|\s*rad|\s*turn)?(?:\s*[,/]\s*|\s+)\d+(?:\.\d+)?%?(?:\s*[,/]\s*|\s+)\d+(?:\.\d+)?%?(?:(?:\s*[,/]\s*|\s+)\d*(?:\.\d+)?%?)?\s*\)$/i;

function extractCssColor(raw: string): string {
  const value: string = raw.trim();
  if (HEX_COLOR_PATTERN.test(value) || FUNC_COLOR_PATTERN.test(value)) {
    return value;
  }
  return '';
}

export const colorCodeProcessor: NgDocPageProcessor<ColorCodeComponent> = {
  component: ColorCodeComponent,
  selector: 'code:not(pre code):not(.ng-doc-code-with-link)',
  nodeToReplace: (element: Element, injector: Injector): Element => {
    const renderer: Renderer2 = injector.get(Renderer2);
    const anchor: HTMLSpanElement = renderer.createElement('span') as HTMLSpanElement;
    return element.parentNode?.insertBefore(anchor, element) ?? element;
  },
  extractOptions: (element: Element): NgDocProcessorOptions<ColorCodeComponent> => ({
    inputs: {
      color: extractCssColor(element.textContent ?? ''),
    },
    content: [[element]],
  }),
};
