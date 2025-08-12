export const getImageUrl = (url: string) => {
  if (url) {
    if (url.includes('http')) {
      url.replace('http://', 'https://');
    }

    url = url.replace(
      'imgcdn.femaledaily.com',
      'editorial.femaledaily.com/wp-content/uploads',
    );

    if (url.includes('https://femaledaily.com/wp360/')) {
      url = url.replace(
        'https://femaledaily.com/wp360/',
        'https://editorial.femaledaily.com/',
      );
    }

    return url.includes('https') ? url : `https:${url}`;
  }
  return '';
};
