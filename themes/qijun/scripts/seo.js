/* global hexo */
// 构建时补全正文图片的 alt / 懒加载属性,不改源 Markdown。

hexo.extend.filter.register('after_post_render', data => {
  if (!data || !data.content) return data;
  data.content = data.content.replace(/<img\b([^>]*?)\/?>/gi, (match, attrs) => {
    let next = attrs.replace(/\s*\/\s*$/, '');
    if (!/\balt\s*=/.test(next)) next += ' alt=""';
    if (!/\bloading\s*=/.test(next)) next += ' loading="lazy"';
    if (!/\bdecoding\s*=/.test(next)) next += ' decoding="async"';
    return `<img${next}>`;
  });
  return data;
});
