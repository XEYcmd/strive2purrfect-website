import { site } from '../data/site';

/** 生成联系组委会的 mailto 链接；未配置邮箱时返回 null。 */
export const contactMailto = (subject: string, body: string): string | null => {
  if (!site.registerEmail) return null;
  return `mailto:${site.registerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
