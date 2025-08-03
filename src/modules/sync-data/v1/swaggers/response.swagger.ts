// import { ApiProperty } from '@nestjs/swagger';

// import { Meta } from 'src/common/responses/common.response';

// import {
//   ResArticleTrendingV1,
//   ResArticleV1,
// } from 'src/modules/article/v1/dto/response.dto';

// import * as syncDataArticleDummy from '../dummy-json/current.sync-data-article.json';
// import * as syncDataArticleTrendingDummy from '../dummy-json/current.sync-data-article-trending.json';

// export class SwgSyncDataArticleV1 {
//   @ApiProperty()
//   meta: Meta;

//   @ApiProperty({ type: ResArticleV1, example: syncDataArticleDummy })
//   data: ResArticleV1;
// }

// export class SwgSyncDataArticleScheduledV1 {
//   @ApiProperty()
//   meta: Meta;

//   @ApiProperty({ type: [ResArticleV1], example: syncDataArticleDummy })
//   data: ResArticleV1[];
// }

// export class SwgSyncDataArticleTrendingV1 {
//   @ApiProperty()
//   meta: Meta;

//   @ApiProperty({
//     type: [ResArticleTrendingV1],
//     example: syncDataArticleTrendingDummy,
//   })
//   data: ResArticleTrendingV1[];
// }

// // export class SwgDeleteArticleEsFromWordpress {
// //   @ApiProperty()
// //   meta: Meta;

// //   @ApiProperty({
// //     example: { id: '1', message: 'success deleted data' },
// //   })
// //   data: { id: string; message: string };
// // }
