export const getImageUrl = (url) => {
    if (url) {
        return url.includes('http') ? url : `http:${url}`
    }
    return ''
}