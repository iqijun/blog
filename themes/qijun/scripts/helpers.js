/* global hexo */
// qijun 主题的模板辅助函数

const collapse = s => s.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

// 纯文本摘要: 优先用 description,否则截取正文
hexo.extend.helper.register('post_summary', function (post, length = 120) {
  const desc = post.description || post.summary;
  if (desc) return collapse(String(desc));
  const text = collapse(this.strip_html(post.content || ''));
  return text.length > length ? `${text.slice(0, length)}…` : text;
});

// 预计阅读分钟数(中文按 400 字/分钟,至少 1 分钟)
hexo.extend.helper.register('reading_minutes', function (post) {
  const text = this.strip_html(post.content || '').replace(/\s+/g, '');
  return Math.max(1, Math.ceil(text.length / 400));
});

// 正文字数(去空白)
hexo.extend.helper.register('char_count', function (post) {
  return this.strip_html(post.content || '').replace(/\s+/g, '').length;
});

// 把文章按年份分组: [{ year, posts: [...] }, ...](按传入顺序)
hexo.extend.helper.register('group_by_year', function (posts) {
  const groups = [];
  posts.forEach(post => {
    const year = post.date.year();
    let g = groups[groups.length - 1];
    if (!g || g.year !== year) {
      g = { year, posts: [] };
      groups.push(g);
    }
    g.posts.push(post);
  });
  return groups;
});

// 是否应显示「更新于」(更新日期晚于发布日期至少一天)
hexo.extend.helper.register('show_updated', function (post) {
  return Boolean(post.updated && post.date && post.updated.diff(post.date, 'days') >= 1);
});

// 规范 URL: 首页去掉 index.html,其余保持 Hexo 路径
hexo.extend.helper.register('canonical_url', function (path) {
  const raw = path == null ? this.path : path;
  if (!raw || raw === 'index.html') return this.full_url_for('/');
  return this.full_url_for(raw);
});

// 相关文章: 按共同标签数排序,其次按日期
hexo.extend.helper.register('related_posts', function (post, limit = 3) {
  if (!post || !post.tags || !post.tags.length) return [];
  const tagIds = new Set();
  post.tags.each(tag => tagIds.add(tag._id));

  const scored = [];
  this.site.posts.each(candidate => {
    if (candidate._id === post._id) return;
    let score = 0;
    candidate.tags.each(tag => {
      if (tagIds.has(tag._id)) score += 1;
    });
    if (score > 0) scored.push({ post: candidate, score });
  });

  scored.sort((a, b) => b.score - a.score || b.post.date.valueOf() - a.post.date.valueOf());
  return scored.slice(0, limit).map(item => item.post);
});
