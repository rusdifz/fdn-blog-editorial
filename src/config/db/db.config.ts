import { DbConfigInterface } from './db.interface';

import { WpPosts, WpPostMeta } from 'src/modules/article/entities/posts.entity';

import { WpUsers, WpUserMeta } from 'src/modules/user/entities/user.entitty';

import { WpTerms } from 'src/modules/taxonomy/entities/terms.entity';
import { WpTermTaxonomy } from 'src/modules/taxonomy/entities/term-taxonomy.entity';
import { WpTermRelationships } from 'src/modules/taxonomy/entities/term-relationships.entity';

import { WpKnrPlayer, WpYoastIndexable } from 'src/common/entities';

import { WpComments } from 'src/modules/comment/entities/comment.entity';

export const dbConfig = (): DbConfigInterface => ({
  db: {
    type: 'mysql',
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    autoLoadEntities: true,
    synchronize: false, // disabled for auto migration syncronize
    logging: false,
    entities: [
      WpPosts,
      WpPostMeta,
      WpUsers,
      WpUserMeta,
      WpYoastIndexable,
      WpTerms,
      WpTermTaxonomy,
      WpTermRelationships,
      WpKnrPlayer,
      WpComments,
    ],
    charset: 'utf8mb4_unicode_ci',
  },
});
