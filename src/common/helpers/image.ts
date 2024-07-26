export function replaceImage(url: string) {
    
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