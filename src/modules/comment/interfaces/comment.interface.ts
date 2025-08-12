export interface ICommentArticle {
  id: number;
  article_id: number;
  parent_id: number;
  content: string;
  author: {
    username: string;
    name: string;
    email: string;
    url: string;
    avatar: string;
    user_wp_id: number;
  };
  created_at: string;
}
