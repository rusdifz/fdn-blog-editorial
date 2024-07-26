import { parse } from 'node-html-parser';

export function parseHtml(text: string): any {
    return parse(text)    
}

// this function does remove all html tags
export function stripHtml(str: string): string {
    return str
      .replace(/<(.|\n)*?>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/amp;/g, '')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, ' ');
  }
  