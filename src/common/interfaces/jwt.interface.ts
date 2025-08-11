export interface IJWTAdmin {
    name: string;
    email: string;
    picture: string;
    sub: string;
    iat: number;
    exp: number;
    jti: string;
}

export interface IJwtUser {
    id?: number;
    version: string;
    device: string;
    key: string;
    post: {
        user_id: number;
        vbuser_id: number;
        username: string;
        fullname: string;
        email: string;
    };
    iat: number;
}
