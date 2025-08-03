import { Injectable } from '@nestjs/common';
import { HttpRequestRepository } from '../http-request.repository';

@Injectable()
export class ArticleHttpService {
  private readonly editorialUrl = process.env.BLOG_HOSTNAME;

  constructor(private httpRequestRepository: HttpRequestRepository) {}

  async renderArticleWordpress(slug: string, index: number): Promise<any> {
    return await this.httpRequestRepository.GET({
      endpoint: `${this.editorialUrl}/render?params=${[slug, index].join(',')}`,
    });
  }

  async renderPreviewArticleWordpress(
    slug: string,
    index: number,
  ): Promise<string> {
    return await this.httpRequestRepository.GET({
      endpoint: `${this.editorialUrl}/render-preview?params=${[slug, index].join(',')}`,
    });
  }

  async clearCacheFe(): Promise<any> {
    return await this.httpRequestRepository.GET({
      endpoint: `${this.editorialUrl}/api/clearCache?clear=all`,
    });
  }
}
