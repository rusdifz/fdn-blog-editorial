import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

import { IAuthorEditorial } from '../../interfaces/user.interface';

export class ResAuthorEditorialV1 implements IAuthorEditorial {
  @ApiProperty()
  @IsNumber()
  id: number;

  @ApiProperty()
  @IsString()
  email?: string;

  @ApiProperty()
  @IsString()
  username: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  image?: string;

  @ApiProperty()
  @IsString()
  bio?: string;
}
