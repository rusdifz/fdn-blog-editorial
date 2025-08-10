import { ApiProperty } from '@nestjs/swagger';

export class Meta {
  @ApiProperty({
    example: 200,
  })
  code: number;

  @ApiProperty({
    example: 'success',
  })
  msg: string;
}

export class MetaNotFound {
  @ApiProperty({
    example: 404,
  })
  code: number;

  @ApiProperty({
    example: 'Not Found',
  })
  msg: string;
}

export class Pagination {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 2923 })
  total: number;

  @ApiProperty({ example: 585 })
  total_page: number;
}
