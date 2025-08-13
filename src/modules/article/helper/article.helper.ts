import { readFileSync } from 'fs';
import { join } from 'path';

export function setContent(os: string, content: string): string {
  const viewsPath = __dirname.replace(
    '/modules/article/helper',
    '/public/views',
  );

  let html = readFileSync(`${viewsPath}/article_detail_header.html`, 'utf-8');
  html += content;
  html += readFileSync(`${viewsPath}/article_detail_footer.html`, 'utf-8');

  let font = 'Roboto';
  let margin = '0 16px';
  if (os === 'ios') {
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

    if (cleanUp && cleanUp.length > 0) {
      ids.push(cleanUp[0]);
    }
  }
  return ids;
};

export function toTitleCase(str: string) {
  return str.replace(/\w\S*/g, function (txt) {
    return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
  });
}

export function generateCat(cat_slugs: string[]) {
  try {
    return cat_slugs.map((slug: string) => {
      return {
        slug,
        name: toTitleCase(slug.replace(/_/g, ' ')),
      };
    });
  } catch (e) {
    throw Error(e);
  }
}

export function extractFirstUrl(
  base: string,
  content: string,
  toArray: boolean = false,
): string {
  if (!content || !content.includes(base)) return '';

  const words = content.split(' ');
  let resp: any = '';

  for (const word of words) {
    if (word.includes(base)) {
      let result = word.slice(word.indexOf(base));
      result = result.replace(/[^a-z0-9]+$/gi, '').replace(/"/g, '');

      if (result.includes('>')) {
        result = result.split('>')[0];
      }

      resp = toArray ? result.split(',') : result;
      break;
    }
  }

  return resp;
}
