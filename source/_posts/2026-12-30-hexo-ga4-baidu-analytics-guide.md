---
title: Hexo 博客访问统计教程：如何申请 GA4 和百度统计 ID 并接入博客
date: 2026-12-30 10:10:00
slug: hexo-ga4-baidu-analytics-guide
permalink: 2026/12/30/hexo-ga4-baidu-analytics-guide/
categories: 技术
tags:
  - Hexo
  - Google Analytics
  - GA4
  - 百度统计
  - 博客
description: "手把手教你申请 Google Analytics 4 的 G- 衡量 ID 和百度统计的 32 位站点 ID，把它们填进 Hexo 博客配置，并在上线后检查统计数据是否生效。"
---

这篇教程教你申请 Google Analytics 4（简称 GA4）和百度统计的 ID，再把两个 ID 填进 Hexo 博客，最后检查访问数据有没有记录下来。我自己的博客之前只用了不蒜子，页脚能看到访问量和访客数。数字涨了会高兴一下，但这些读者是从搜索引擎来的，还是从微信、X 点进来的，不蒜子就答不上来了。

整个过程不复杂：分别去两个网站创建自己的博客站点，各拿到一串 ID，然后填进配置文件。建议先打开一个记事本，拿到 ID 就贴进去。下面以本博客 `https://blog.full-stacker.com` 为例，你操作时换成自己的博客地址。

<!--more-->

## 为什么要同时用 GA4 和百度统计

不蒜子胜在简单，装上就能在页面显示访问总数。但它没有后台报表，看不到访客从哪里来、先看了哪篇文章，也看不出某篇文章最近几天的阅读变化。

GA4 和百度统计可以互相补充：

- **GA4 适合分析海外访客和 Google 搜索带来的流量。** 从 Google、X 等海外网站进来的读者，用 GA4 查看比较方便。它还能关联 Google Search Console，看看读者在 Google 搜了什么词才找到你的文章。缺点是，国内没有使用代理的访客，很多时候连不上 Google 的统计服务。
- **百度统计在国内一般可以直接访问。** 读者从微信、公众号，或者用国内浏览器打开博客，这些访问可以由百度统计补上。

两个一起装，平时分别看各自的报表就行。不蒜子也可以留着，继续在页脚显示总数。GA4 和百度统计的计算方式不同，能记录到的访客也不完全相同，所以两边数字对不上很正常，不用把它们加在一起算。

## 第一部分：申请 Google Analytics 4 的衡量 ID

GA4 里要找的是「衡量 ID」，格式像 `G-XXXXXXXXXX`。后台会出现「账号」「媒体资源」「数据流」几个词。对个人博客来说，账号是管理网站统计的地方，一个博客建一个媒体资源，数据流负责把这个博客的访问数据传进去。

在国内申请 GA4，需要先确保浏览器能打开 Google。

### 第 1 步：登录并创建账号

1. 打开 [Google Analytics](https://analytics.google.com/)，登录 Google 账号，建议用一个会长期使用的账号。
2. 第一次使用，点击「开始衡量」。如果之前用过 Google Analytics，进入「管理」，点击「创建」，再选择「账号」。已经有账号、只想给新博客加统计的话，可以在「创建」里直接选「媒体资源」，跳到第 2 步。
3. 填写账号名称，比如「我的个人网站」。这个名字只在后台显示，读者看不到。
4. 数据共享设置决定你愿意向 Google 分享哪些信息。不想分享可以取消勾选，也可以保留默认设置。然后点击「下一步」。

### 第 2 步：创建媒体资源，时区选北京时间

1. 填写媒体资源名称，比如「我的 Hexo 博客」。以后如果有第二个网站，再单独建一个媒体资源，两边的数据就不会混在一起。
2. 报告时区选择 **中国（GMT+8）**，也就是北京时间。每天的报表按这个时区统计。如果选成美国时区，你在北京时间早上看到的访问，可能会被算进前一天。币种对不卖东西的博客影响不大，可以选人民币。
3. 点击「下一步」，选择行业类别和业务规模。个人博客选一个接近自己内容的行业即可，比如写技术文章就选和计算机、互联网相关的；业务规模选最小的一档就好。选完点击「下一步」。
4. 选择你打算如何使用 Google Analytics。个人博客主要想知道有多少人读文章、读者从哪里来。浏览一下页面上各个选项的说明，选最接近这个需求的即可。Google 会根据这些选择生成默认报告。
5. 点击「创建」。新账号还需要接受 Google Analytics 的服务条款，阅读后按提示同意。

### 第 3 步：添加网站数据流，复制衡量 ID

1. 创建媒体资源后，继续添加数据流。如果中途关掉了页面，进入「管理」，在「数据收集和修改」下点击「数据流」，再点击「添加数据流」。
2. 平台选择「网站」。博客不是手机 App，不用选 iOS 应用或 Android 应用。
3. 填写网站网址。本博客填 `blog.full-stacker.com`。输入框前面如果可以选择协议，选 `https://`，后面只填域名；不要写到某一篇文章的具体地址。
4. 填写数据流名称，比如「我的 Hexo 博客网站」。「增强型衡量」保持开启，Google 也建议启用它，之后仍可以单独关掉不需要的项目。
5. 点击「创建数据流」。
6. 在「数据流详情」里找到 **衡量 ID**，它以 `G-` 开头。连同 `G-` 一起复制到记事本。后面填写博客配置时，用的就是这个 ID。

### 以后忘了，去哪里找回 GA4 的 ID

不用重新申请，随时可以回来查看：

**登录 [Google Analytics](https://analytics.google.com/) → 选中自己的博客 → 管理 → 数据收集和修改 → 数据流 → 点击对应的网站数据流 → 数据流详情 → 衡量 ID**

Google 的另一篇帮助文档把入口写成「管理 → 媒体资源设置 → 数据流」。如果你的后台是这种显示，在「媒体资源设置」下找「数据流」即可。完整步骤见 [Google 官方设置说明](https://support.google.com/analytics/answer/9304153?hl=zh-Hans)。

## 第二部分：申请百度统计的 32 位 ID

百度统计会给每个网站生成一段统计代码。填进本博客配置时，只需要这段代码里的 32 个字符。

### 第 1 步：登录百度统计

打开 [百度统计官网](https://tongji.baidu.com/)，点击页面上的「登录」或「进入产品」。已经有百度账号的话，可以用百度账号登录。

如果页面让你选择账号类型，个人博客选 **站长版** 就可以，它是免费的。客户版主要面向投放百度推广广告的用户。

### 第 2 步：新增网站

1. 登录后进入 **使用设置 → 账户设置 → 网站列表**。百度统计的不同版本入口略有不同，也可能是 **管理 → 网站列表**，或者 **使用设置 → 网站列表**。
2. 点击页面右上方的「新增网站」。
3. 按下面的方式填写：

| 要填的内容 | 怎么填 | 本博客的例子 |
| --- | --- | --- |
| 网站域名 | 只填读者实际访问的域名，不带 `https://` | `blog.full-stacker.com` |
| 网站首页 | 填博客首页地址，和实际打开的首页保持一致 | `https://blog.full-stacker.com/` |
| 网站名称 | 选填，写一个自己能认出来的名字 | 我的 Hexo 博客 |
| 行业 | 如果页面出现行业选项，选最接近博客内容的一项 | 技术博客选计算机、互联网相关行业 |

百度官方文档列出的字段是网站域名、网站首页和网站名称，前两项必填。你看到的页面如果多了行业或验证码，按页面提示填写；没有这些项目也不影响创建。

域名要写完整。我的博客放在 `blog` 这个子域名下，所以填 `blog.full-stacker.com`，不要只填 `full-stacker.com`。

4. 点击「确定」。创建成功后，页面会自动跳转到「代码管理 → 获取代码」。百度的帮助文档里，这个地方也写作「代码获取」。

### 第 3 步：从统计代码里取出 32 位 ID

获取代码页面默认显示异步分析代码，保留默认选项即可，电脑和手机访问都适用。下面是示例，代码里的 x 是占位符，你需要换成自己后台里的那一串：

```html
<script>
var _hmt = _hmt || [];
(function() {
  var hm = document.createElement("script");
  // 下面 hm.js? 后面引号内的 32 个字符，就是百度统计 ID
  hm.src = "https://hm.baidu.com/hm.js?xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";
  var s = document.getElementsByTagName("script")[0];
  s.parentNode.insertBefore(hm, s);
})();
</script>
```

在代码里找到 `hm.js?`，从问号后面开始复制，一直复制到后面的引号之前：

<p><code>https://hm.baidu.com/hm.js?<span style="color: #d93025; font-weight: bold; word-break: break-all;">xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx</span></code></p>

<p><span style="color: #d93025;">红色的 32 个字符就是百度统计 ID。</span></p>

这 32 位通常由数字 0–9 和字母 a–f 组成。填写本博客配置时，**不要带上 `hm.js?` 和引号，也不要把整段 `<script>` 粘贴进去**。建议先粘贴到记事本里检查一下，前后不要多出空格或换行。

以后忘了，可以进入 **使用设置 → 代码管理 → 代码获取**（部分版本是 **管理 → 代码管理 → 代码获取**），选中自己的博客；也可以在「网站列表」中点击对应网站的「获取代码」。

不要为了重新获取代码而删除网站。百度官方说明，删除网站后再重新添加，生成的 ID 会改变，原来的历史数据也会被删除。详见 [百度统计代码介绍](https://tongji.baidu.com/holmes/Analytics/%E6%93%8D%E4%BD%9C%E6%89%8B%E5%86%8C/%E4%BD%BF%E7%94%A8%E8%AE%BE%E7%BD%AE/%E4%BB%A3%E7%A0%81%E7%AE%A1%E7%90%86/%E4%BB%A3%E7%A0%81%E5%AE%89%E8%A3%85/%E7%99%BE%E5%BA%A6%E7%BB%9F%E8%AE%A1%E4%BB%A3%E7%A0%81%E4%BB%8B%E7%BB%8D)。

## 第三部分：把两个 ID 填进 Hexo 博客

### 本博客的配置方法

打开博客根目录下的 `_config.qijun.yml`，它和 `_config.yml` 在同一层。已有 `analytics` 就替换里面的两个 ID；没有的话，把下面这段加到文件末尾。这段配置需要主题支持，使用其他主题的读者请看下一小节。

```yaml
analytics:
  google: G-XXXXXXXXXX   # 填入 GA4 衡量 ID，留空则不加载
  baidu: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx   # 填入百度统计 32 位 ID，留空则不加载
```

填写时注意这几点：

- `google` 和 `baidu` 前面各缩进两个空格，不要用 Tab。冒号后面也要留一个空格。
- 只替换 ID，后面的 `#` 和注释可以保留，也可以删掉。
- 暂时只申请了一个也没关系，另一个留空就不会加载。例如只有 GA4 时：

```yaml
analytics:
  google: G-XXXXXXXXXX
  baidu: ""
```

本博客的 `qijun` 主题会读取这两个配置。去掉首尾空白后仍为空的 ID 不会输出对应脚本；两个都留空时，页面里不会出现 GA4 或百度统计代码。填入 ID 后，主题会在页面 `<head>` 里写入统计脚本，并且只在主机名不是 `localhost`、也不是 `127.0.0.1` 时加载。GA4 使用 `https://www.googletagmanager.com/gtag/js?id=` 加上衡量 ID，百度统计使用 `https://hm.baidu.com/hm.js?` 加上 32 位站点 ID。

保存后，在博客根目录运行下面的命令，重新生成网站：

```bash
npx hexo clean
npx hexo generate
```

Hexo 生成的是静态网页，改完本地配置还要部署，线上博客才会更新。本博客通过 GitHub Actions 发布，把配置改动合并或推送到仓库默认分支后，会自动构建并发布。其他博客可以运行 `npx hexo deploy`，或者使用自己平时的发布方式。

### 其他 Hexo 主题或自建主题

先在主题配置文件或文档里搜索 `google`、`analytics`、`baidu`。不少主题已经留好了填写位置，优先使用主题自带的配置，升级主题时也更方便。填写前看清楚主题要求的是 ID 还是完整代码。

如果主题没有提供，就在主题的 `layout` 目录里找到所有页面共用的 `head` 模板。本博客对应的是 `themes/qijun/layout/_partial/head.ejs`。把下面两段异步脚本放进公共的 `<head>` 中，Google 建议紧跟在开头的 `<head>` 标签后面：

```html
<!-- Google Analytics 4 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>

<!-- 百度统计 -->
<script>
var _hmt = _hmt || [];
(function() {
  var hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";
  var s = document.getElementsByTagName("script")[0];
  s.parentNode.insertBefore(hm, s);
})();
</script>
```

Google 代码里有两处 `G-XXXXXXXXXX`，都要换成同一个衡量 ID。百度的代码建议直接从自己的百度统计后台复制整段；原代码如果写的是 `//hm.baidu.com/...`，会自动跟随当前网页使用的协议，保留原样即可。

Google 在 2026 年 11 月更新了默认安装代码。你现在从 GA4 后台手动添加代码时，可能会看到下面这种形式：

```html
<!-- Google tag -->
<script async src="https://www.googletagmanager.com/gtm.js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
```

手动接入时，直接使用后台提供的整段代码就可以。前面的 `gtag.js` 写法，Google 说明已安装的网站仍能继续使用。**两种 Google 代码只装一种**，也不要给新版 `gtm.js` 代码额外加上 `gtag('config', ...)`。详情见 [Google 代码说明](https://developers.google.com/tag-platform/gtagjs)。如果已经通过主题配置填了 ID，就不要再手动添加脚本，否则可能重复统计。

## 第四部分：上线后用 3 分钟检查统计有没有生效

等网站部署完成后再检查。下面打开的都应该是线上博客，不是自己电脑上的预览地址。

### 第 1 步：用无痕窗口查看统计请求

1. 用 Chrome 打开一个无痕窗口。Chrome 的无痕窗口默认不运行大多数扩展，可以避开广告拦截插件。如果你允许过广告拦截插件在无痕模式下运行，先把它临时关掉。
2. 打开自己的线上博客，按 **F12** 打开开发者工具。Mac 上也可以按 **Command + Option + I**，Windows 上可以按 **Ctrl + Shift + I**。
3. 点击 **Network（网络）**，筛选类型选 **All（全部）**，勾选 **Disable cache（停用缓存）**，然后刷新页面。开发者工具要在刷新前打开，才能记录到页面加载时发出的请求。
4. 在 Network 的筛选框里依次输入下面的词，每查完一个就清空，再查下一个。

| 搜索内容 | 正常情况下能看到什么 |
| --- | --- |
| `gtag` | Google 统计脚本 `googletagmanager.com/gtag/js` 的请求；使用新版 Google 代码时，改搜 `gtm.js` |
| `collect` | 发往 Google Analytics 的上报请求。返回 204 也属于正常情况 |
| `hm.js` | `hm.baidu.com/hm.js` 的请求，说明百度统计脚本已加载 |
| `hm.gif` | `hm.baidu.com/hm.gif` 的请求，说明百度统计正在上报访问 |

脚本加载成功，只代表浏览器拿到了统计代码，所以还要确认有上报请求。点开请求可以查看详细地址，核对里面的 ID 是否和自己填写的一致。在国内测试 GA4，需要保证测试用的浏览器能够访问 Google。

### 第 2 步：到两个后台查看访问记录

- **GA4：** 打开 Google Analytics，选中自己的博客，点击左侧 **报告 → 实时**。保持测试页面打开，或者再点进一篇文章，看看实时报告中有没有活跃用户和对应的网页。
- **百度统计：** 选中自己的网站，打开 **代码管理 → 代码安装检查**，查看首页代码状态，显示「代码安装正确」即可。如果显示「未发起检查」，点击刷新。然后打开 **实时访客** 报告，查看有没有刚才访问的页面。

百度的自动检查只能作为参考。官方说明，如果首页地址会跳转，或者统计代码通过外部 JavaScript 加载，自动检查可能提示未检测到代码。这时以浏览器里的请求和实时访客报告为准。

Google 说明，新的媒体资源最长可能需要 30 分钟才开始收集数据；百度说明，正确安装后一般 20 分钟左右可以查看数据。刚上线时没看到记录，等一会儿再刷新就好。完整的汇总报表还会更晚一些。

## 常见问题

### 自己测不到，是不是没装好？

先检查浏览器。广告拦截插件会拦截统计请求，无痕窗口里如果允许了这些扩展，同样会被拦截。[Safari 的防跨站跟踪](https://support.apple.com/zh-cn/guide/safari/sfri40732/mac)会限制网站跟踪，Safari 上安装的内容拦截器也可能拦住统计代码。测 GA4 时建议换一个没装扩展的 Chrome。

如果还是没有数据，在线上页面右键选择「查看网页源代码」，搜索自己填写的 ID。找不到的话，检查是否已经部署成功、配置有没有写错，以及浏览器或 CDN 是否还缓存着旧页面。

### 本地预览会不会污染统计数据？

如果不加限制，会的。用 `hexo server` 打开 `localhost:4000` 或 `127.0.0.1` 预览文章时，反复刷新也可能被记成访问。

使用主题配置的话，可以打开本地预览，用前面的 Network 方法检查一次。本地页面没有发出统计请求，说明主题已经排除了本地访问。本博客主题在 `localhost` 和 `127.0.0.1` 上会直接跳过统计脚本，不会上报。

自己维护主题的读者，可以用下面这段代码让统计只在正式域名下运行。**它会替代第三部分手动添加的两段代码**，不要叠加使用：

```html
<script>
(function () {
  // 换成自己的博客域名；localhost 等其他地址不会上报
  if (window.location.hostname !== "blog.full-stacker.com") return;

  var googleId = "G-XXXXXXXXXX";
  var baiduId = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx";

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());

  var g = document.createElement("script");
  g.async = true;
  g.src = "https://www.googletagmanager.com/gtm.js?id=" + googleId;
  document.head.appendChild(g);

  window._hmt = window._hmt || [];
  var hm = document.createElement("script");
  hm.async = true;
  hm.src = "https://hm.baidu.com/hm.js?" + baiduId;
  document.head.appendChild(hm);
})();
</script>
```

这段示例使用 Google 当前默认的 `gtm.js` 加载方式。只需要其中一种统计时，删掉另一种对应的代码即可。如果不想改主题代码，本地预览时可以开启浏览器的广告拦截功能，阻止这些统计请求发出。

### HTTP、HTTPS 和域名前的 www 要怎么统一？

在浏览器里打开自己的博客，看地址栏最后停留在哪个网址，以这个地址为准。

- 博客启用了 HTTPS，GA4 的网站网址、百度统计的网站首页，以及 Hexo 根目录 `_config.yml` 中的 `url`，都统一使用 HTTPS。统计脚本也要用 HTTPS 加载，避免 HTTPS 页面拦截 HTTP 资源。
- `example.com` 和 `www.example.com` 不是同一个主机名。如果访问其中一个会跳转到另一个，就填跳转后的那个。如果两个地址都能单独打开，建议在托管平台设置跳转，统一到一个正式地址。
- 本博客使用 `blog.full-stacker.com`，前面没有 `www`，填写时也不要额外加上。

### 怎么把 GA4 关联到 Google Search Console？

GA4 可以看出读者是不是从 Google 搜索来的。想知道读者具体搜了哪些词，还需要关联 Google Search Console。

1. 打开 [Google Search Console](https://search.google.com/search-console/)，添加自己的博客并验证网站所有权。还没验证的话，也可以在关联过程中按提示完成验证。
2. 回到 GA4，进入 **管理 → 产品关联 → Search Console 关联**，点击「关联」。
3. 点击「选择账号」，选择自己博客对应的 Search Console 媒体资源，点击「确认」，再点击「下一步」。
4. 选择博客对应的网站数据流，点击「下一步」，检查设置后提交。
5. Search Console 报告默认不会发布到左侧导航。可以在左侧导航的「库」中找到这个报告集合，再发布它。

关联时，你需要拥有 GA4 媒体资源的「编辑者」权限，并且是对应 Search Console 媒体资源的已验证所有者。Google 说明，Search Console 的数据会在收集 48 小时后提供，所以刚关联完看不到搜索词，不用急着重新设置。

## 发布前再检查一遍

1. GA4 填的是以 `G-` 开头的完整衡量 ID。
2. 百度统计填的只有 `hm.js?` 后面的 32 个字符。
3. 配置已经保存，博客已经重新生成并发布。
4. 线上博客在无痕窗口中发出了统计请求，两个后台都能看到访问记录。

刚装好的几个小时数据通常很少，过几天再来看读者从哪里来、哪篇文章读的人多，会更有参考价值。

## 官方参考

- [Google Analytics](https://analytics.google.com/)
- [为网站和应用设置 Google Analytics](https://support.google.com/analytics/answer/9304153?hl=zh-Hans)
- [查找 Google Analytics 衡量 ID](https://support.google.com/analytics/answer/9539598?hl=zh-Hans)
- [使用 gtag.js 设置 Google 代码](https://developers.google.com/tag-platform/gtagjs)
- [Google Analytics 实时报告](https://support.google.com/analytics/answer/9271392?hl=zh-Hans)
- [将 Search Console 与 Google Analytics 相关联](https://support.google.com/analytics/answer/10737381?hl=zh-Hans)
- [Google Search Console](https://search.google.com/search-console/)
- [百度统计官网](https://tongji.baidu.com/)
- [百度统计：网站列表与新增网站](https://tongji.baidu.com/holmes/Analytics/%E6%93%8D%E4%BD%9C%E6%89%8B%E5%86%8C/%E4%BD%BF%E7%94%A8%E8%AE%BE%E7%BD%AE/%E8%B4%A6%E6%88%B7%E8%AE%BE%E7%BD%AE/%E7%BD%91%E7%AB%99%E5%88%97%E8%A1%A8)
- [百度统计：统计代码获取](https://tongji.baidu.com/holmes/Analytics/%E6%93%8D%E4%BD%9C%E6%89%8B%E5%86%8C/%E4%BD%BF%E7%94%A8%E8%AE%BE%E7%BD%AE/%E4%BB%A3%E7%A0%81%E7%AE%A1%E7%90%86/%E4%BB%A3%E7%A0%81%E5%AE%89%E8%A3%85/%E7%BB%9F%E8%AE%A1%E4%BB%A3%E7%A0%81%E8%8E%B7%E5%8F%96)
- [百度统计：代码自动检查及状态说明](https://tongji.baidu.com/holmes/Analytics/%E6%93%8D%E4%BD%9C%E6%89%8B%E5%86%8C/%E4%BD%BF%E7%94%A8%E8%AE%BE%E7%BD%AE/%E4%BB%A3%E7%A0%81%E7%AE%A1%E7%90%86/%E4%BB%A3%E7%A0%81%E6%A3%80%E6%9F%A5/%E4%BB%A3%E7%A0%81%E8%87%AA%E5%8A%A8%E6%A3%80%E6%9F%A5%E5%8F%8A%E7%8A%B6%E6%80%81%E8%AF%B4%E6%98%8E)
- [百度统计：实时访客](https://tongji.baidu.com/holmes/Analytics/%E6%93%8D%E4%BD%9C%E6%89%8B%E5%86%8C/%E6%A6%82%E5%86%B5/%E6%B5%81%E9%87%8F%E5%88%86%E6%9E%90/%E5%AE%9E%E6%97%B6%E8%AE%BF%E5%AE%A2)
- [Safari 浏览器：阻止跨站跟踪](https://support.apple.com/zh-cn/guide/safari/sfri40732/mac)
