/* Atlas integration only. Controls are extracted from the pinned guanmo-ai source. */
(() => {
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const resourceId = document.body.dataset.resource;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let locale = params.get("lang") === "zh-CN" ? "zh-CN" : "en";
  let paused = false;
  let visible = true;
  let stopped = false;
  let pauseStart = 0;
  let pauseDuration = 0;
  let sequence = 0;
  const frames = new Map();
  const animations = new Set();
  const originals = new WeakMap();
  const translations = {
    "Pause motion": "暂停动效",
    "Resume motion": "继续动效",
    Loading: "加载中",
    Size: "尺寸",
    Duration: "周期",
    Color: "颜色",
    Reset: "重置",
    "Slide to confirm": "滑动确认",
    "Hold to delete": "长按删除",
    "Keep holding to delete": "请持续按住以删除",
    Deleted: "已删除",
    "Copy link": "复制链接",
    Copied: "已复制",
    "Link copied": "已复制链接",
    "Copy failed. Try again.": "复制失败，请重试。",
    "Try 2468": "试试 2468",
    "Wrong code, try again": "验证码错误，请重试",
    Verified: "验证成功",
    "Next step": "下一步",
    "Previous step": "上一步",
    Refreshing: "正在刷新",
    Updated: "已更新",
    "Pause breathing": "暂停呼吸练习",
    "Resume breathing": "继续呼吸练习",
    "New tag": "新标签",
    "Press Enter": "按回车添加",
    "Choose a plan": "选择方案",
    "Show password": "显示密码",
    "Hide password": "隐藏密码",
    Strength: "强度",
    "Too short": "长度不足",
    Weak: "弱",
    Fair: "一般",
    Good: "良好",
    Strong: "强",
    "Daily trend": "每日趋势",
    "Elastic string: drag it and let go, or press Space to pluck":
      "拖动后松开弦线，或按空格键拨弦",
    "Magnet grid: move the pointer or use the arrow keys and the dots gather toward it":
      "移动指针或按方向键使点阵聚拢",
    "Merge drops: drag the small drop into the big one and they merge":
      "将小水滴拖向大水滴使其融合",
    "Ripple pad: tap to make ripples; hold longer for bigger ones":
      "点按产生涟漪，长按让涟漪变大",
    "Tap to add 25%. Tap again when full to empty.":
      "点按逐档升高水位，满后再点清空。",
    "Weekly trend": "每周趋势",
    "Monthly trend": "每月趋势",
    "Yearly trend": "每年趋势",
    "Ink Switch": "墨滴开关",
    Daily: "每日",
    Basic: "基础版",
    Free: "免费",
    Pro: "专业版",
    Team: "团队版",
    "$4/mo": "每月 $4",
    "$12/mo": "每月 $12",
    Like: "点赞",
    Increase: "增加",
    Decrease: "减少",
    Send: "发送",
    Sent: "已发送",
    Download: "下载",
    "Download started": "下载开始",
    "Download complete": "下载完成",
    "Download canceled": "下载已取消",
    "Downloading, tap to cancel": "下载中，再按一次取消",
    "Swipe to confirm": "滑动确认",
    Confirmed: "已确认",
    Confirm: "确认",
    "Drag to confirm": "拖动确认",
    "Notifications on": "通知已开启",
    "Notifications off": "通知已关闭",
    "Toggle notifications": "切换通知",
    "Enable notifications": "开启通知",
    Play: "播放",
    Pause: "暂停",
    Overview: "概览",
    Activity: "动态",
    Analytics: "分析",
    Revenue: "收入",
    Audience: "受众",
    Growth: "增长",
    Week: "本周",
    Month: "本月",
    Year: "本年",
    Weekly: "每周",
    Monthly: "每月",
    Yearly: "每年",
    Today: "今天",
    "Design the flow": "设计流程",
    "Build the prototype": "制作原型",
    "Ship the details": "完成细节",
    "Design tokens": "设计令牌",
    "Motion study": "动效研究",
    "Final review": "最终评审",
    "Gather requirements": "收集需求",
    "Sketch wireframes": "绘制线框图",
    "Write the handoff": "编写交付说明",
    "Open actions": "展开操作",
    "Close actions": "关闭操作",
    Search: "搜索",
    Home: "首页",
    Share: "分享",
    Save: "收藏",
    Edit: "编辑",
    Delete: "删除",
    "Toggle switch": "切换开关",
    "Toggle ink switch": "切换墨滴开关",
    "Bloom toggle": "花朵开关",
    "Flip coin": "抛硬币",
    Volume: "音量",
    Rating: "评分",
    Progress: "进度",
    "Toggle dominoes": "切换多米诺骨牌",
  };
  function translate(value) {
    if (locale === "en") return value;
    const trimmed = value.trim();
    if (Object.hasOwn(translations, trimmed))
      return value.replace(trimmed, translations[trimmed]);
    return value
      .replace(/^Step (\d+) of (\d+)$/, "第 $1 步，共 $2 步")
      .replace(/^Digit (\d+)$/, "第 $1 位数字")
      .replace(/^Remove (.+)$/, "移除 $1")
      .replace(/^Hue (\d+)°$/, "色相 $1°")
      .replace(/^Tide Progress (\d+)%$/, "潮汐进度 $1%")
      .replace(/^(\d) of 5$/, "$1 分，满分 5 分")
      .replace(
        /^(\d) \/ 5 · .+$/,
        (_, score) =>
          score +
          " / 5 · " +
          ["", "很差", "较差", "一般", "良好", "极好"][score],
      )
      .replace(/^(\d+) percent$/, "$1%")
      .replace(/^Row (\d+), column (\d+)$/, "第 $1 行，第 $2 列")
      .replace(
        /^Flip coin, showing (sun|moon)$/,
        (_, side) => "抛硬币，当前为" + (side === "sun" ? "太阳面" : "月亮面"),
      )
      .replace(/^(\d+) stars?$/, "$1 星");
  }
  function localize() {
    root.lang = locale;
    document.querySelectorAll("[data-en][data-zh]").forEach((node) => {
      const text = locale === "en" ? node.dataset.en : node.dataset.zh;
      if (node.textContent !== text) node.textContent = text;
    });
    const walker = document.createTreeWalker(
      document.querySelector("#root"),
      NodeFilter.SHOW_TEXT,
    );
    for (let node; (node = walker.nextNode()); ) {
      if (node.parentElement.closest("[data-en],script,style,.chip")) continue;
      const saved = originals.get(node);
      const value =
        saved?.rendered === node.nodeValue ? saved.original : node.nodeValue;
      const rendered = translate(value);
      originals.set(node, { original: value, rendered });
      if (node.nodeValue !== rendered) node.nodeValue = rendered;
    }
    for (const node of document.querySelectorAll(
      "[aria-label],[aria-valuetext],[placeholder]",
    )) {
      for (const attr of ["aria-label", "aria-valuetext", "placeholder"]) {
        if (!node.hasAttribute(attr)) continue;
        const key =
          attr === "aria-label"
            ? "atlasLabel"
            : attr === "placeholder"
              ? "atlasPlaceholder"
              : "atlasValue";
        const renderedKey = key + "Rendered";
        const value =
          node.dataset[renderedKey] === node.getAttribute(attr)
            ? node.dataset[key]
            : node.getAttribute(attr);
        const rendered = translate(value);
        node.dataset[key] = value;
        node.dataset[renderedKey] = rendered;
        if (node.getAttribute(attr) !== rendered)
          node.setAttribute(attr, rendered);
      }
    }
  }
  function send(type, data = {}) {
    if (parent !== window)
      parent.postMessage({ type, resourceId, ...data }, location.origin);
  }
  const now = () =>
    performance.now() -
    pauseDuration -
    (stopped ? performance.now() - pauseStart : 0);
  function schedule(id, record) {
    record.native = requestAnimationFrame(() => {
      if (stopped) return;
      frames.delete(id);
      record.callback(now());
    });
  }
  function activity() {
    const next = paused || !visible || document.hidden;
    root.dataset.galleryActive = String(!next);
    if (next === stopped) return;
    if (next) {
      pauseStart = performance.now();
      stopped = true;
      frames.forEach((record) => cancelAnimationFrame(record.native));
      for (const animation of document.getAnimations()) {
        if (animation.playState === "running") {
          animation.pause();
          animations.add(animation);
        }
      }
    } else {
      pauseDuration += performance.now() - pauseStart;
      stopped = false;
      for (const [id, record] of frames) schedule(id, record);
      animations.forEach((animation) => {
        if (animation.playState === "paused") animation.play();
      });
      animations.clear();
    }
  }
  window.atlasUI = {
    motion: media,
    performance: { now },
    requestFrame(callback) {
      const id = ++sequence;
      const record = { callback, native: 0 };
      frames.set(id, record);
      if (!stopped) schedule(id, record);
      return id;
    },
    cancelFrame(id) {
      cancelAnimationFrame(frames.get(id)?.native);
      frames.delete(id);
    },
    ready() {
      // The original sections also use the hidden caption as their accessible name.
      const caption = document.querySelector(".caption h2");
      if (caption)
        Object.assign(
          caption.dataset,
          document.querySelector("#root h1").dataset,
        );
      localize();
      new MutationObserver(localize).observe(document.querySelector("#demo"), {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["aria-label", "aria-valuetext"],
      });
      // Do not turn an aborted swipe beyond the threshold into a keyboard click.
      if (document.body.dataset.upstream === "swipe-confirm") {
        const knob = document.querySelector(".swipe-knob");
        let aborted = false;
        knob.addEventListener(
          "pointerdown",
          () => {
            aborted = false;
          },
          true,
        );
        knob.addEventListener(
          "pointercancel",
          () => {
            aborted = true;
          },
          true,
        );
        knob.addEventListener(
          "click",
          (event) => {
            if (aborted && event.detail !== 0) {
              event.preventDefault();
              event.stopImmediatePropagation();
            }
          },
          true,
        );
      }
      // Match the open flower in the gallery cover without simulating a click.
      if (
        root.hasAttribute("data-poster") &&
        resourceId === "ui-moments-bloom-toggle"
      )
        document.querySelector(".bloom").setAttribute("aria-checked", "true");
      document.querySelector("#pause").addEventListener("click", (event) => {
        paused = !paused;
        event.currentTarget.setAttribute("aria-pressed", String(paused));
        event.currentTarget.textContent = paused
          ? "Resume motion"
          : "Pause motion";
        localize();
        activity();
      });
      document.addEventListener("visibilitychange", activity);
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        activity();
      }).observe(document.querySelector("#demo"));
      activity();
      send("atlas:inline-ready");
    },
  };
  root.toggleAttribute(
    "data-compact",
    params.has("inline") || params.has("thumb") || params.has("motion-preview"),
  );
  root.toggleAttribute(
    "data-poster",
    params.has("poster") && params.has("inline"),
  );
  root.toggleAttribute(
    "data-showcase",
    params.has("thumb") ||
      params.has("motion-preview") ||
      root.hasAttribute("data-poster"),
  );
  root.dataset.theme = params.get("theme") === "dark" ? "dark" : "light";
  root.lang = locale;
  root.dataset.galleryActive = "true";
  addEventListener("message", (event) => {
    if (event.source !== parent || event.origin !== location.origin) return;
    const data = event.data;
    if (data?.resourceId && data.resourceId !== resourceId) return;
    if (data?.type === "atlas:preview-config") {
      if (["en", "zh-CN"].includes(data.locale)) locale = data.locale;
      if (["light", "dark"].includes(data.theme))
        root.dataset.theme = data.theme;
      localize();
      send("atlas:resource-state", { locale, theme: root.dataset.theme });
    } else if (data?.type === "atlas:replay") location.reload();
  });
  addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      !event.defaultPrevented &&
      !params.has("inline")
    )
      send("atlas:escape");
  });
})();
