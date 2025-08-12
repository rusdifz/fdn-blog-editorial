import { IJwtUser } from 'src/common/interfaces/jwt.interface';
// 498
export interface ResponseDecodeTokenNew {
  meta: {
    code: number;
    msg: string;
  };
  data: IJwtUser;
  error?: {
    [key: string]: any;
  };
}

// response lambda
export interface ResponseDecodeTokenOld {
  statusCode: number;
  body: IJwtUser;
}
