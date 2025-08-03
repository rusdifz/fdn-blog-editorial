import { Injectable, CanActivate, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import * as jwt from 'jsonwebtoken'
import { CheckDevice, CheckKey } from './validator.guard';

@Injectable()
export class HeaderGuard implements CanActivate {
  constructor(){}

  async canActivate(context: ExecutionContext) {
    const request = await context.switchToHttp().getRequest();
    const { device, key, version } = request.headers;

    if (!device || !key || !version) {
      throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
    }
     
    if(!await CheckDevice(device)){
      throw new HttpException('Invalid Device', HttpStatus.FORBIDDEN);
    }

    if(!await CheckKey(key, device)){
      throw new HttpException('Invalid Key', HttpStatus.FORBIDDEN);
    }
     
    if(version != '1.5'){
      throw new HttpException('Invalid Version', HttpStatus.FORBIDDEN);
    }
 
    return true

  }

}
