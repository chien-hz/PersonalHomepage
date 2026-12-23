/* Whiteo® — small, dependency-free interactions. */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = reduceMotion ? 'auto' : 'smooth';

  /* ------------------------------------------------------------------------
     Current year
     ------------------------------------------------------------------------ */
  $$('[data-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  /* ------------------------------------------------------------------------
     Soft cursor glow (fine pointers only)
     ------------------------------------------------------------------------ */
  const glow = $('.cursor-glow');
  if (glow && window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
    document.documentElement.classList.add('has-cursor-glow');
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    window.addEventListener('pointermove', (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
    }, { passive: true });

    const follow = () => {
      currentX += (targetX - currentX) * 0.11;
      currentY += (targetY - currentY) * 0.11;
      glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      window.requestAnimationFrame(follow);
    };
    window.requestAnimationFrame(follow);
  }

  /* ------------------------------------------------------------------------
     Scroll progress rail
     ------------------------------------------------------------------------ */
  const railNum = $('#railNum');
  const updateRail = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    doc.style.setProperty('--progress', (progress * 100).toFixed(2));
    if (railNum) railNum.textContent = String(Math.round(progress * 100)).padStart(2, '0');
  };

  window.addEventListener('scroll', updateRail, { passive: true });
  window.addEventListener('resize', updateRail, { passive: true });

  /* ------------------------------------------------------------------------
     Tabs
     ------------------------------------------------------------------------ */
  const tabs = $$('.tab');
  const panels = $$('.tab-panel');
  const works = $('#work');
  const tabHash = new Map(tabs.map((tab) => [tab.dataset.hash, tab.dataset.panel]));

  const activateTab = (tab, { updateHash = true, scroll = false } = {}) => {
    const panelId = tab.dataset.panel;

    tabs.forEach((item) => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });

    panels.forEach((panel) => {
      panel.hidden = panel.id !== panelId;
    });

    if (updateHash) {
      const hash = tab.dataset.hash;
      if (hash) {
        window.history.replaceState(null, '', `#${hash}`);
      } else {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }

    if (scroll) {
      const tabbarTop = $('.tabbar').getBoundingClientRect().top;
      if (tabbarTop < 0 && works) {
        window.scrollTo({
          top: works.getBoundingClientRect().top + window.scrollY - 8,
          behavior: smooth,
        });
      }
    }

    window.requestAnimationFrame(updateRail);
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      activateTab(tab, { scroll: true });
    });

    tab.addEventListener('keydown', (event) => {
      const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (!keys.includes(event.key)) return;

      event.preventDefault();
      let nextIndex = index;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;

      const next = tabs[nextIndex];
      activateTab(next);
      next.focus({ preventScroll: true });
    });
  });

  const initialHash = window.location.hash.replace('#', '');
  if (initialHash && tabHash.has(initialHash)) {
    const initialTab = tabs.find((tab) => tab.dataset.panel === tabHash.get(initialHash));
    if (initialTab) {
      activateTab(initialTab, { updateHash: false });
      if (initialHash !== 'work') {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            works?.scrollIntoView({ behavior: 'auto', block: 'start' });
          });
        });
      }
    }
  }

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    if (!hash || !tabHash.has(hash)) return;

    const nextTab = tabs.find((tab) => tab.dataset.panel === tabHash.get(hash));
    if (!nextTab) return;

    if (nextTab.getAttribute('aria-selected') !== 'true') {
      activateTab(nextTab, { updateHash: false });
    }
    works?.scrollIntoView({ behavior: smooth, block: 'start' });
  });

  updateRail();

  /* ------------------------------------------------------------------------
     Vibe Atlas micro-demos
     ------------------------------------------------------------------------ */
  const ATLAS_META = [
    { number: 'N°01', title: '悬停', sub: 'Hover', chip: '鼠标' },
    { number: 'N°02', title: '弹性', sub: 'Spring', chip: '动效' },
    { number: 'N°03', title: '毛玻璃', sub: 'Backdrop Blur', chip: '外观' },
  ];

  $$('[data-atlas]').forEach((atlas) => {
    const slides = $$('.atlas-slide', atlas);
    const dots = $$('.atlas-dots i', atlas);
    const count = $('.atlas-count', atlas);
    const number = $('.atlas-no', atlas);
    const title = $('.atlas-title', atlas);
    const sub = $('.atlas-sub', atlas);
    const chip = $('.atlas-chip', atlas);
    let index = 0;

    const playSpring = (slide) => {
      if (!slide) return;
      slide.classList.remove('is-playing');
      // Force a style flush so the animation can be replayed.
      void slide.offsetWidth;
      slide.classList.add('is-playing');
    };

    const show = (nextIndex) => {
      index = (nextIndex + slides.length) % slides.length;

      slides.forEach((slide, slideIndex) => {
        slide.hidden = slideIndex !== index;
      });
      dots.forEach((dot, dotIndex) => {
        dot.classList.toggle('is-active', dotIndex === index);
      });

      const meta = ATLAS_META[index];
      if (number) number.textContent = meta.number;
      if (title) title.textContent = meta.title;
      if (sub) sub.textContent = meta.sub;
      if (chip) chip.textContent = meta.chip;
      if (count) count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;

      if (index === 1) {
        window.requestAnimationFrame(() => playSpring(slides[1]));
      }
    };

    $('[data-atlas-prev]', atlas)?.addEventListener('click', () => show(index - 1));
    $('[data-atlas-next]', atlas)?.addEventListener('click', () => show(index + 1));

    $$('[data-spring]', atlas).forEach((button) => {
      button.addEventListener('click', () => playSpring(button.closest('.atlas-slide')));
    });

    const blurToggle = $('[data-blur-toggle]', atlas);
    const blurStage = $('[data-blur-stage]', atlas);
    if (blurToggle && blurStage) {
      const label = $('span', blurToggle);
      const syncBlur = () => {
        const isOn = blurToggle.getAttribute('aria-checked') === 'true';
        blurStage.classList.toggle('is-blurred', isOn);
        if (label) label.textContent = isOn ? 'on' : 'off';
      };

      blurToggle.addEventListener('click', () => {
        const next = blurToggle.getAttribute('aria-checked') !== 'true';
        blurToggle.setAttribute('aria-checked', String(next));
        syncBlur();
      });
      syncBlur();
    }
  });

  /* ------------------------------------------------------------------------
     Detail dialog
     ------------------------------------------------------------------------ */
  const dialog = $('#detailDialog');
  if (!dialog) return;

  const detailMeta = $('#detailMeta');
  const detailTitle = $('#detailTitle');
  const detailBody = $('#detailBody');
  const detailFooter = $('#detailFooter');

  const tagMarkup = (tags = []) => (
    tags.length ? `<div class="detail-tags">${tags.map((tag) => `<span class="detail-tag">${tag}</span>`).join('')}</div>` : ''
  );

  const productDetails = {
    studio: {
      meta: 'PRODUCT / 01 · MACOS',
      tags: ['RECORDING', 'EDITING', 'AI', 'MACOS'],
      title: 'Whiteo Studio',
      content: `
        <p class="detail-lead">把屏幕变成一间小工作室。</p>
        <p>Whiteo Studio 是一个 Mac 上的录屏与剪辑工具，目标很简单：把「录下来」到「发出去」之间的距离缩短到几步。</p>
        <p>它会跟随光标自动缩放画面、识别并剪掉停顿，还能生成字幕。你也可以把一段粗剪交给 Claude Code 或 Codex，让 Agent 按你的要求精修。</p>
        <h3>它会做什么</h3>
        <ul>
          <li>自动缩放：跟随光标，把重要的操作放大。</li>
          <li>字幕与停顿处理：自动生成，也能手动调整。</li>
          <li>人声增强与导出预设：让录出来的声音更清楚。</li>
          <li>Agent 工作流：把剪辑意图写成指令，交给 AI 完成。</li>
        </ul>
        <p>现在，它还在持续打磨中。这个页面里的界面，是它工作方式的一个小样板。</p>
      `,
    },
    slide: {
      meta: 'PRODUCT / 02 · PRESENTATION',
      tags: ['DESIGN', 'PRESENTATION', 'PPTX', 'AGENT SKILL'],
      title: 'Whiteo Slide',
      content: `
        <p class="detail-lead">让每一页都有一点棱角。</p>
        <p>Whiteo Slide 是一个面向演示与图文卡片的编辑器。你可以直接从画布开始，而不是先面对一堆空白幻灯片。</p>
        <p>内置的字距、网格和动效预设会把设计细节照顾到。导出时，文字、形状和图片依旧可以在 PowerPoint 里继续编辑。</p>
        <h3>它会做什么</h3>
        <ul>
          <li>画布直接编辑：看到什么，就得到什么。</li>
          <li>原生 PPTX 导出：交付之后，别人还能改。</li>
          <li>设计系统与模板：一键换一种语气。</li>
          <li>Agent Skill：让 AI 帮你生成、重排与检查版面。</li>
        </ul>
        <p>适合需要快速做一份好看的 deck，又不想被模板感困住的人。</p>
      `,
    },
    ui: {
      meta: 'PRODUCT / 03 · AGENT SKILL',
      tags: ['SKILL', 'UI', 'CLAUDE CODE', 'CODEX'],
      title: 'Whiteo UI Skill',
      content: `
        <p class="detail-lead">让 AI 写的界面，更像一个决定。</p>
        <p>Whiteo UI Skill 是给 Claude Code、Codex 等 AI 编程工具使用的界面设计 Skill。它先帮你确定方向，再处理排版、配色和细节。</p>
        <p>它不是一套组件库，也不会把界面变成同一种味道。它更像一位会提问的设计搭档：先聊清楚语气和目标，再开始动手。</p>
        <h3>它会做什么</h3>
        <ul>
          <li>多方向风格探索：先看不同，再做选择。</li>
          <li>中文排版与网格：照顾真实的内容长度。</li>
          <li>动效与交互细节：让使用手感连贯起来。</li>
          <li>子 Agent 视觉走查：从用户视角挑毛病。</li>
        </ul>
        <p>配套的作品与提示词，会放在 GitHub 上持续更新。</p>
      `,
    },
    book: {
      meta: 'PRODUCT / 04 · NOTES',
      tags: ['NOTES', 'AI', 'GUIDES', 'ARCHIVE'],
      title: 'Whiteo Book',
      content: `
        <p class="detail-lead">把用过的东西，整理成可以复用的经验。</p>
        <p>Whiteo Book 是我的 AI 实战资源站：模型实测、项目复盘、工具笔记，以及可以照着做的指南。</p>
        <p>我尽量写清楚「为什么」，而不是只留下「怎么做」。因为工具和模型会过时，判断不会。</p>
        <h3>它会做什么</h3>
        <ul>
          <li>模型实测：在真实任务里比较，而不是只看跑分。</li>
          <li>项目笔记：留下过程中的取舍与复盘。</li>
          <li>工作流整理：把一次成功变成可重复的步骤。</li>
        </ul>
        <p>它是我自己的第二大脑，也希望对你有用。</p>
      `,
    },
    atlas: {
      meta: 'PRODUCT / 05 · INTERACTION',
      tags: ['GLOSSARY', 'INTERACTION', 'VIBE CODING', 'EDUCATION'],
      title: 'Vibe Atlas',
      content: `
        <p class="detail-lead">把术语变成可以亲手按一下的东西。</p>
        <p>Vibe Atlas 用可交互的小例子解释 Vibe Coding 里的术语与组件：hover、spring、backdrop blur、加载状态……</p>
        <p>每个例子都可以直接玩。先感受差别，再看名字和代码，比从定义开始更容易记住。</p>
        <h3>它会做什么</h3>
        <ul>
          <li>可交互示例：看到变化，也看得到原因。</li>
          <li>中英术语对照：知道它在说什么，也知道它叫什么。</li>
          <li>前端基础概念：从按钮到布局，一点点拆开。</li>
          <li>适合新手：不假设你已经会写代码。</li>
        </ul>
        <p>上面的三张小卡片，就是这个项目的一个迷你预览。</p>
      `,
    },
    selector: {
      meta: 'PRODUCT / 06 · AI WORKFLOW',
      tags: ['BOOKMARKLET', 'CHROME EXTENSION', 'AI WORKFLOW'],
      title: 'Selector',
      content: `
        <p class="detail-lead">指一下，说你要什么。</p>
        <p>Selector 是一个可视化元素选择器：点击页面元素，写下修改意图，再把整理好的上下文复制给 AI。</p>
        <p>它减少的是「描述问题」的成本。对于设计师和需要改界面的开发者，这能省掉很多来回确认。</p>
        <h3>它会做什么</h3>
        <ul>
          <li>点选元素：不用在 DOM 里猜。</li>
          <li>多选与层级：一次选清楚相关的部分。</li>
          <li>意图标注：把「哪里不对」说具体。</li>
          <li>一键复制给 AI：生成可执行的上下文。</li>
        </ul>
        <p>有书签版和 Chrome 扩展版两种形态。</p>
      `,
    },
    notch: {
      meta: 'PRODUCT / 07 · MACOS',
      tags: ['MACOS', 'NOTES', 'MARKDOWN'],
      title: 'Notch Notes',
      content: `
        <p class="detail-lead">笔记应该待在你视线中央。</p>
        <p>Notch Notes 把 Markdown 便签藏进 MacBook 的刘海。鼠标移过去，它展开；离开，它收起。</p>
        <p>它适合记下临时想法、会议要点，或者正在写的那一行。不用切换应用，也不打断当前的思路。</p>
        <h3>它会做什么</h3>
        <ul>
          <li>刘海展开：在需要的时候出现。</li>
          <li>Markdown 编辑：轻量，直接。</li>
          <li>快捷键：一只手就能操作。</li>
          <li>本地存储：笔记是你的，不是平台的。</li>
        </ul>
        <p>安静地待着，就是这个工具最重要的功能。</p>
      `,
    },
    find: {
      meta: 'PRODUCT / 08 · MACOS',
      tags: ['MACOS', 'SEARCH', 'PRODUCTIVITY'],
      title: 'Whiteo Find',
      content: `
        <p class="detail-lead">寻找文件，不该是一种等待。</p>
        <p>Whiteo Find 是一个毫秒级的 Mac 文件检索工具。按 ⇧⌘F，搜索框从屏幕正中唤起。</p>
        <p>它使用本地索引，支持文件名、路径和拼音搜索，也允许你排除不关心的目录。</p>
        <h3>它会做什么</h3>
        <ul>
          <li>全局快捷键：不用先找到访达。</li>
          <li>拼音与路径搜索：想得起来就能找到。</li>
          <li>毫秒级响应：输入的速度，就是结果的速度。</li>
          <li>本地优先：索引留在你的电脑里。</li>
        </ul>
        <p>它只做一件事：让你更快找到那个文件。</p>
      `,
    },
    git: {
      meta: 'PRODUCT / 09 · DESKTOP',
      tags: ['GIT', 'DESKTOP', 'READ ONLY'],
      title: 'Whiteo Git',
      content: `
        <p class="detail-lead">看清每一次改动，再决定下一步。</p>
        <p>Whiteo Git 是一个只读的 Git 可视化桌面工具：打开项目，就能看到分支、提交历史和 AI 改动的每一个文件。</p>
        <p>把「只读」当作产品边界，是为了让你安心地看。不会误点提交，也不会在查看历史时不小心切换分支。</p>
        <h3>它会做什么</h3>
        <ul>
          <li>分支与提交图：项目的历史，一眼看清。</li>
          <li>文件级 diff：改动落在哪里，直接点开。</li>
          <li>AI 改动标识：知道哪些内容来自 Agent。</li>
          <li>只读浏览：看的时候，不会破坏任何东西。</li>
        </ul>
        <p>当你想「先看看」，它就可以打开。</p>
      `,
    },
  };

  const articleDetails = [
    {
      meta: '2026.12.18 · 设计 / 思考',
      title: '把个人主页做成一件作品',
      tags: ['PERSONAL SITE', 'DESIGN', 'WRITING'],
      content: `
        <p class="detail-lead">个人网站不是简历的另一种排版方式。它更像一个可以走进去的房间，告诉别人你是谁、在意什么，以及你最近在做什么。</p>
        <p>过去一年，我在自己的站点上反复改了很多版。改到后来，我越来越确定一件事：主页不是信息越多越好，而是节奏越清楚越好。</p>
        <p>我把主页拆成三层：第一层是气质，用一句话和一张图让人知道你大概是谁；第二层是作品，用具体的东西证明你所说的；第三层是入口，让人知道怎么继续和你产生联系。</p>
        <p>视觉上我依赖三个东西：网格、留白、字重。网格让页面稳定，留白让内容有呼吸，字重决定别人先看见什么。颜色只需要一个记忆点，比如一点黄。</p>
        <p>最后，网站要能被更新。一个永远停留在半年前的主页，比一个简单一点、但持续变化的主页更不可信。</p>
        <p>所以，与其一次做完，不如让它像一个产品那样慢慢长。</p>
      `,
    },
    {
      meta: '2026.11.02 · AI / 实践',
      title: '和 AI 一起写代码的第 300 天',
      tags: ['AI', 'WORKFLOW', 'BUILDING'],
      content: `
        <p class="detail-lead">第 300 天，我最确定的结论是：AI 不会替我做决定，但它会极大缩短验证决定的时间。</p>
        <p>一开始我用它补全代码，后来用它查文档、写脚本、做小工具。真正改变工作方式的，不是它写得有多快，而是我可以更快地看到「这个想法不行」。</p>
        <p>我的流程大致是：先把问题写清楚，再让它给出两三个方案；选一个做最小验证；最后自己读一遍所有改动。</p>
        <p>我犯过的错误，大多来自「一次让它做太多事」。上下文一多，约束就容易互相打架。把任务切小，反而更快。</p>
        <p>还有一个变化是，我开始更认真地写注释、提交信息和设计说明。因为这些东西现在不只是写给人看，也写给我和 AI 的下一次上下文。</p>
        <p>如果这 300 天留下了什么，大概不是某个工具，而是一种更耐心的试错方式。</p>
      `,
    },
    {
      meta: '2026.10.21 · 产品 / 随笔',
      title: '我为什么还在做小工具',
      tags: ['SMALL TOOLS', 'PRODUCT', 'MAKING'],
      content: `
        <p class="detail-lead">大工具解决大问题，小工具解决今天的问题。</p>
        <p>我做的很多东西，需求都很小：去掉一次重复点击，让一个信息更容易找到，或者把一个常用的动作缩短到 3 秒。</p>
        <p>小工具的好处是边界清楚。一次只解决一个动作，就能很快判断它到底有没有用。</p>
        <p>它也是一种保持手感的方式。做大项目的时候，你很容易很久都看不到完成的东西；小工具则会不断给你反馈。</p>
        <p>当然，小工具不等于随意。即使只做一件事，也值得认真想它该怎么被找到、被理解、被继续维护。</p>
        <p>如果你也在做小工具，先做那个你自己每天都会打开的东西。</p>
      `,
    },
    {
      meta: '2026.09.06 · 设计 / 方法',
      title: '从一句需求到一套界面',
      tags: ['INTERFACE', 'PROCESS', 'DESIGN'],
      content: `
        <p class="detail-lead">把界面当成一句话的翻译。</p>
        <p>接到一个界面需求时，我会先把它翻译成一句话：这个页面应该让人先感觉到什么，再做什么？</p>
        <p>这句话会决定很多后面的选择：是安静还是热烈，是信息优先还是氛围优先，是紧凑还是松弛。</p>
        <p>然后才是结构。信息层级、阅读顺序、留白比例、按钮的位置，都是这句话的语法。</p>
        <p>颜色和动效是语气。它们不需要很多，但需要一致。一个页面里如果每样东西都在强调自己，就没有东西被强调。</p>
        <p>最后，我会关掉设计工具，在浏览器里从头走一遍。好的界面往往不是「设计出来」的，而是被使用了一遍之后留下来的。</p>
      `,
    },
  ];

  const openArticle = (article) => {
    detailMeta.textContent = article.meta;
    detailTitle.textContent = article.title;
    detailBody.innerHTML = `${tagMarkup(article.tags)}${article.content}`;
    detailFooter.innerHTML = `
      <a class="button button--dark" href="https://x.com/whiteo" target="_blank" rel="noreferrer">在 X 上继续聊 <span aria-hidden="true">↗</span></a>
    `;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  };

  const openProduct = (product) => {
    detailMeta.textContent = product.meta;
    detailTitle.textContent = product.title;
    detailBody.innerHTML = `${tagMarkup(product.tags)}${product.content}`;
    detailFooter.innerHTML = `
      <a class="button button--dark" href="https://github.com/whiteo" target="_blank" rel="noreferrer">去 GitHub 看看 <span aria-hidden="true">↗</span></a>
    `;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  };

  $$('[data-article]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const article = articleDetails[Number(trigger.dataset.article)];
      if (article) openArticle(article);
    });
  });

  $$('[data-product]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const product = productDetails[trigger.dataset.product];
      if (product) openProduct(product);
    });
  });

  $('.detail-close', dialog)?.addEventListener('click', () => dialog.close());

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
      return;
    }

    if (event.target.closest('[data-close-dialog]')) {
      dialog.close();
    }
  });

  dialog.addEventListener('close', () => {
    if (dialog.hasAttribute('open')) {
      dialog.removeAttribute('open');
    }
  });
})();
