export function replaceImage(url: string) {
    console.log('url', url);
    
    // url = url.replace(
    //     /(https:\/\/|http:\/\/|\/\/)?imgcdn.femaledaily.com/gi,
    //     "https://editorial.femaledaily.com/wp-content/uploads"
    // );
    
    // url = url.replace(
    //     /(https:\/\/|http:\/\/|\/\/)?editorial.femaledaily.com/gi,
    //     "https://editorial.femaledaily.com"
    // );

    url = url.replace(
        /(https:\/\/|http:\/\/|\/\/)?imgcdn.femaledaily.com/ig, 
        'https://editorial.femaledaily.com/wp-content/uploads'
    )

    url = url.replace(
        /(https:\/\/|http:\/\/|\/\/)?editorial.femaledaily.com/ig, 
        'https://editorial.femaledaily.com'
    )
    
    return url;
    
}