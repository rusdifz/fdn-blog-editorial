import { DbConfigInterface } from './db.interface';

import { 
    WpPosts, 
    WpPostMeta
} from '../../modules/article/entities/posts.entity'

import { WpUsers } from '../../common/entities/author.entity';

import { WpYoastIndexable} from '../../common/entities/yoast.entity';

import { WpTerms } from '../../modules/taxonomy/entities/terms.entity';
import { WpTermTaxonomy } from '../../modules/taxonomy/entities/term-taxonomy.entity';
import { WpTermRelationships } from '../../modules/taxonomy/entities/term-relationships.entity';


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
            WpYoastIndexable,
            WpTerms, 
            WpTermTaxonomy, 
            WpTermRelationships 
        ],
        charset: "utf8mb4_unicode_ci"
    },
});