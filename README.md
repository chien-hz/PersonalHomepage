# Whiteo® — 个人网站

一个不依赖框架的静态个人网站：网格纸背景、超大字号、手绘感角色、可交互的小组件，以及产品、Skills、文章、关于我、交流五个内容面板。

![Whiteo® makes things.](assets/og-cover.png)

> 视觉与叙事参考：[Oil® — oilloil.org](https://www.oiloil.org/)。  
> 本站的插画、界面 demo 与代码均为原创实现，未使用参考站点的图片或代码。站内人物、项目、文章与联系方式是演示内容，发布前请替换成你自己的信息。

## 预览

仓库文件可以直接下载后打开 `index.html`，无需安装依赖。也可以启动一个本地服务：

```bash
# 在项目根目录
python3 -m http.server 4173
# 然后打开 http://127.0.0.1:4173
```

不需要构建，没有第三方依赖，所有插画与图标都是内联 SVG / CSS 绘制，离线可用。

## 文件结构

```text
.
├── index.html              # 页面结构、插画与 SVG 图标
├── styles.css              # 设计系统、组件、动画与响应式
├── app.js                  # Tabs、弹窗、可交互 demo、阅读进度、文章/产品数据
├── favicon.svg             # 站点图标
├── feed.xml                # RSS 订阅源
├── assets/
│   ├── og-cover.png        # 社交分享图 1200×630
│   └── og-cover.svg        # 分享图源文件
└── README.md
```

## 已实现的内容

- **Hero**：`Whiteo® makes things.` 大标题、原创角色与猫的 SVG 插画、网格纸与暖黄色光晕。
- **产品面板**：9 个产品卡片，每个配一套用 HTML/CSS 做出的拟真界面：录屏剪辑、演示导出、UI 作品集、书籍、交互 demo、元素选择器、刘海笔记、文件搜索、Git 可视化。
- **Vibe Atlas 可交互 demo**：悬停、Spring 回弹、毛玻璃开关，可直接操作；支持前后切换与键盘操作。
- **Skills**：两组共 8 张 Skill 卡片，手绘风 SVG 小场景 + 星级 / 价格标签。
- **文章**：4 张编辑风封面卡片，点击封面或「阅读全文」打开文章弹窗；弹窗内容可滚动，支持 Esc、点击遮罩和关闭按钮。
- **关于我**：自述、标签、经历卡片、工作原则与「Now」小条。
- **交流**：4 种合作方式的卡片，点击后直接打开带主题的邮件草稿；底部有主要联系 CTA。
- **联系区 & 页脚**：GitHub、X、Email、RSS 四个入口，RSS 指向本地 `feed.xml`。
- **细节**：左侧阅读进度轨、随鼠标移动的暖光、顶部 TAB 下划线、卡片 hover、页内平滑滚动、深链 `#skills` / `#writing` 等。
- **响应式**：桌面、平板、手机布局；手机端五个 TAB 正好排成一行，卡片改为单列。
- **无障碍与动效**：TAB 支持方向键 / Home / End，`aria-selected` / `aria-controls`、焦点可见；提供 `prefers-reduced-motion` 降级。

## 发布前建议替换

| 替换项 | 位置 |
| --- | --- |
| 名字、角色、中文名、Hero 文案 | `index.html` 中 `hero-title`、`hero-meta`、`<title>`、meta description |
| 个人介绍、经历、工作方式 | `index.html` 的 `#panel-about` |
| 产品卡片文案、名称、图标 | `index.html` 的 `#panel-products`；产品弹窗正文在 `app.js` 的 `productDetails` |
| Skills 与仓库链接 | `index.html` 的 `#panel-skills`；当前指向 `github.com/whiteo` |
| 文章卡片与正文 | 卡片在 `index.html` 的 `#panel-writing`；完整文章在 `app.js` 的 `articleDetails` |
| 合作方式与邮件主题 | `index.html` 的 `#panel-collaborate` |
| 联系方式 | `index.html` 的 `.contact-list`；Email 文本与 `mailto:` |
| 社交地址 | `index.html` 顶部 GitHub、`app.js` 弹窗按钮、`feed.xml` 的 `link` |
| 站点域名 | `<link rel="canonical">`、`og:url`、`og:image`、`twitter:image`、`feed.xml` |
| 邮箱 | 全局搜索 `hello@whiteo.studio` |
| GitHub / X | 全局搜索 `github.com/whiteo`、`x.com/whiteo` |
| 品牌插画与图标 | `index.html` 顶部 `<svg class="svg-sprite">` 内的 symbol；Hero 插画用 `#hero-scene` |
| 主题色、圆角、字体、容器宽度 | `styles.css` 顶部的 `:root` 变量 |

### 修改品牌色

在 `styles.css` 顶部改这几项即可：

```css
:root {
  --paper: #fffdf8;
  --ink: #1a1a1a;
  --highlight: #ffdf85;
  --gold: #e6b743;
  --line: #e7e2d7;
  --wrap: 760px;
}
```

### 新增一个产品

1. 在 `index.html` 的 `.product-list` 中复制一张 `.product-card`，修改标题、图标、文案与 `data-product`。
2. 在 `<svg class="svg-sprite">` 中增加一个 48×48 的图标 symbol（或复用已有图标）。
3. 在 `app.js` 的 `productDetails` 里添加同一个 key 的弹窗内容。

### 重新生成社交分享图

`assets/og-cover.svg` 是 1200×630 的源文件。用浏览器打开后截取 1200×630 的页面，或使用设计工具导出即可；路径保持为 `assets/og-cover.png`。

### 重新生成 RSS

`feed.xml` 目前包含 4 篇文章的标题、日期、链接与摘要。替换成你的域名与文章链接即可。

## 部署

这是一个纯静态站点，可以直接部署到：

- Vercel / Netlify / Cloudflare Pages：根目录即发布目录，无构建命令。
- GitHub Pages：在仓库 `Settings → Pages` 中选择 `Deploy from a branch`，分支选 `main`、目录选 `/ (root)`。保存后通常可通过 `https://chien-hz.github.io/PersonalHomepage/` 访问。
- 任何支持静态文件的服务器或对象存储。

部署后请务必把 canonical、OG/Twitter 图片和 RSS 中的 `whiteo.studio` 替换成你的真实域名（例如 GitHub Pages 地址）。

## 备注

- 页面内所有按钮、链接和弹窗都可以用键盘操作。
- 第三方字体、图片 CDN、分析脚本均未引入，页面完全自包含。
- 使用了 `dialog` 元素、`:has()` 和 `100svh` 等现代 CSS 特性；在较老浏览器中主要降级为静态弹层与常规布局。
