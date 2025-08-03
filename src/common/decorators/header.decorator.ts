import { applyDecorators } from '@nestjs/common';
import { ApiHeader } from '@nestjs/swagger';

export function CommonHeaders() {
    return applyDecorators(
        ApiHeader({
            name: 'key',
            required: true,
        }),
        ApiHeader({
            name: 'version',
            required: true,
        }),
        ApiHeader({
            name: 'device',
            required: true,
        }),
    );
}

export const AuthorizationHeader = (required = false) => {
    return {
        name: 'Authorization',
        required,
    };
};

export const CSRFHeader = (required = false) => {
    return {
        name: 'csrf-token',
        required,
    };
};
