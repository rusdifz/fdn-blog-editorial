import { readFileSync } from 'fs';
import { join } from 'path';

export function setContent(os: string, content: string): string {
  const viewsPath = join(__dirname, '..', 'views');
  let html = readFileSync(`${viewsPath}/article_detail_header.html`, 'utf-8');
  html += content;
  html += readFileSync(`${viewsPath}/article_detail_footer.html`, 'utf-8');

  let font = 'Roboto';
  let margin = '0 16px';
  if (os === 'iOS') {
    font = '-apple-system, HelveticaNeue';
    margin = '0 20px';
  }

  html = html.replace('$font', font);
  html = html.replace('$margin', margin);
  html = html.replace(
    '<img class="aligncenter size-full',
    '<img class="aligncenter img-responsive',
  );
  html = html.replace(/\r\n/g, '<br>');

  return html;
}

export const extractAudioValues = (str: string) => {
  const ids = [];
  for (let i = 0; i < str.length; i++) {
    const cleanUp = str[i].match(/\d+/gi);
    if (cleanUp.length > 0) {
      ids.push(cleanUp[0]);
    }
  }
  return ids;
};
