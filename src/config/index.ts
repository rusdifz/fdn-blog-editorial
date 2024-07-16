import { esConfig } from './elasticsearch/elasticsearch.config'
import { dbConfig } from './db/db.config';
// import { redisConfig } from './redis/redis.config';
import { telegramConfig } from './telegram/telegram.config';

export const configIndex = {
    isGlobal: true,
    load: [dbConfig, esConfig, telegramConfig]
};
