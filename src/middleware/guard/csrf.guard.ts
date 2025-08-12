import {
    CanActivate,
    ExecutionContext,
    HttpException,
    Injectable,
} from '@nestjs/common';
import { httpPost } from '../../common/helpers/http'

@Injectable()
export class CSRFGuard implements CanActivate {
    private readonly csrfUrl = process.env.CSRF_SERVICE;
    constructor() {}
    
    async canActivate(context: ExecutionContext): Promise<boolean> {
        try {
            const request = context.switchToHttp().getRequest();
            const module = process.env.CSRF_MODULE_GB_COMMENT
            const csrfToken = request.headers['csrf-token'];

            if (!csrfToken) {
                throw new HttpException('CSRF token error', 419);
            }

            const data = {
                module
            };

            const resp = await httpPost(this.csrfUrl, '', data, request.headers['authorization'],  csrfToken)

            if (resp.meta.code != 200) {
                console.log('resp csrf guard : ', resp);
                throw new HttpException('CSRF token error', 419);
            }

            return true;
        } catch (err) {
            console.log('csrf API err -> ');
            console.log(err);
            throw new HttpException('CSRF token error', 419);
        }
    }

}
