import { expect, test } from "@playwright/test";

test("Phone previews keep an even rim and the original screen proportions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("#home?lang=zh-CN");
  for (const [width, height, visible] of [[1440, 900, 3], [390, 844, 3], [320, 680, 3]]) {
    await page.setViewportSize({ width, height });
    const hero = page.locator(".home-hero-device:visible");
    await expect(hero).toHaveCount(visible);
    const frames = page.locator(".home-hero-device:visible");
    const geometry = await frames.evaluateAll((devices) => devices.map((device) => {
      const image = device.querySelector("img");
      const outerStyle = getComputedStyle(device);
      const imageStyle = getComputedStyle(image);
      const rim = ["Top", "Right", "Bottom", "Left"].map((side) =>
        parseFloat(imageStyle["border" + side + "Width"]),
      );
      const screenWidth = parseFloat(imageStyle.width) - rim[1] - rim[3];
      const screenHeight = parseFloat(imageStyle.height) - rim[0] - rim[2];
      return {
        rim: rim[0],
        rimDifference: Math.max(...rim) - Math.min(...rim),
        radius: imageStyle.borderTopLeftRadius,
        matchesShell: imageStyle.borderTopLeftRadius === outerStyle.borderTopLeftRadius,
        proportionDifference: Math.abs(
          screenWidth - screenHeight * Number(image.getAttribute("width")) / Number(image.getAttribute("height")),
        ),
      };
    }));
    expect(geometry).toHaveLength(visible);
    for (const frame of geometry) {
      expect(frame.rim).toBeGreaterThanOrEqual(3);
      expect(frame.rimDifference).toBeLessThan(0.1);
      expect(frame.radius).toBe("18% 8.4%");
      expect(frame.matchesShell).toBe(true);
      expect(frame.proportionDifference).toBeLessThan(1);
    }
  }
});

test("Home sections enter with the scroll and retain focus and reduced-motion behavior", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("#home?lang=en");
  await expect(page.locator("#main")).toHaveAttribute("data-home-chapters", "");
  // Sample the intermediate animation frames independently of scroll snapping.
  await page.evaluate(() => { document.documentElement.style.scrollSnapType = "none"; });
  await page.evaluate(() => document.fonts.ready);
  const hero = page.locator('[data-home-panel="intro"]');
  const carousel = hero.locator(".home-trials");
  const heading = page.locator(".home-cases-heading");
  const featured = page.locator(".home-components li").first();
  const opacity = (node) =>
    node.evaluate((el) => Number(getComputedStyle(el).opacity));
  const scrollTo = (node, part, edge = "top") =>
    node.evaluate((el, { part, edge }) => {
      window.scrollBy({ top: el.getBoundingClientRect()[edge] - innerHeight * part, behavior: "instant" });
    }, { part, edge });

  await expect(carousel).toHaveCSS("opacity", "1");
  await scrollTo(hero, 0.6, "bottom");
  await expect.poll(() => opacity(carousel)).toBeLessThan(0.8);

  const title = heading.getByRole("heading");
  await scrollTo(heading, 0.77);
  await expect.poll(() => opacity(title)).toBeGreaterThan(0.2);
  await expect.poll(() => opacity(title)).toBeLessThan(0.9);
  await scrollTo(heading, 0.45);
  await expect(title).toHaveCSS("opacity", "1");

  const rail = page.locator(".home-rail-track").first();
  const first = rail.getByRole("link").first();
  const third = rail.getByRole("link").nth(2);
  await scrollTo(rail, 0.77);
  await expect.poll(async () => (await opacity(first)) - (await opacity(third))).toBeGreaterThan(0.08);
  await first.evaluate((el) => el.focus({ preventScroll: true }));
  await expect(first).toHaveCSS("opacity", "1");
  await expect(third).toHaveCSS("opacity", "1");

  await scrollTo(featured, 0.77);
  const component = featured.getByRole("link");
  await expect.poll(() => opacity(component)).toBeLessThan(0.9);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(component).toHaveCSS("opacity", "1");
  await expect(component).toHaveCSS("translate", "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => opacity(component)).toBeLessThan(0.9);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(carousel).toHaveCSS("opacity", "1");

  await page.setViewportSize({ width: 900, height: 720 });
  await scrollTo(heading, 0.77);
  await expect.poll(() => opacity(title)).toBeGreaterThan(0.2);
  await expect.poll(() => opacity(title)).toBeLessThan(0.9);
});

test("A wheel gesture or Page Down lands on the next complete home chapter", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("#home?lang=zh-CN");
  await expect(page.locator("#main")).toHaveAttribute("data-home-chapters", "");
  const panel = (name) => page.locator(`[data-home-panel="${name}"]`);
  const expectAligned = async (name) => {
    await expect.poll(() => panel(name).evaluate((el) =>
      Math.abs(el.getBoundingClientRect().top - document.querySelector("#topbar").getBoundingClientRect().bottom),
    )).toBeLessThan(2);
    await expect.poll(() => panel(name).evaluate((el) =>
      Math.abs(el.getBoundingClientRect().bottom - innerHeight),
    )).toBeLessThan(2);
  };

  await expectAligned("intro");
  await page.mouse.move(980, 410);
  await page.mouse.wheel(0, 85);
  await page.mouse.wheel(0, 180);
  await page.mouse.wheel(0, 280);
  await expectAligned("cases");
  await expect(panel("cases").getByRole("heading", { name: "精选案例" })).toBeInViewport();
  await page.keyboard.press("PageDown");
  await expectAligned("wide");
  await expect(panel("wide").getByRole("heading")).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.keyboard.press("PageDown");
  await expectAligned("components");
  await page.keyboard.press("PageUp");
  await expectAligned("wide");
});

test("A vertical touch swipe settles on the full featured case chapter", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
  });
  try {
    const page = await context.newPage();
    await page.goto("#home?lang=zh-CN");
    await expect(page.locator("#main")).toHaveAttribute("data-home-chapters", "");
    const client = await context.newCDPSession(page);
    const swipe = (type, y) => client.send("Input.dispatchTouchEvent", {
      type, touchPoints: y === undefined ? [] : [{ x: 185, y }],
    });
    await swipe("touchStart", 735);
    for (let y = 675; y >= 135; y -= 60) await swipe("touchMove", y);
    await swipe("touchEnd");
    const cases = page.locator('[data-home-panel="cases"]');
    await expect.poll(() => cases.evaluate((el) =>
      Math.abs(el.getBoundingClientRect().top - document.querySelector("#topbar").getBoundingClientRect().bottom),
    )).toBeLessThan(2);
    await expect(cases.getByRole("heading", { name: "精选案例" })).toBeInViewport();
    await expect(cases.locator(".home-hero-screens")).toBeInViewport({ ratio: 0.98 });
  } finally {
    await context.close();
  }
});

test("The home index selects a case and featured components open ready to try", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("#home?lang=en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Discover design ideas\s*for better interfaces/);
  const hero = page.getByRole("region", { name: "Featured mobile screens" });
  await expect(hero.locator("img:visible")).toHaveCount(3);
  await expect(hero.locator("[data-hero-slide]")).toHaveCount(4);
  await expect(hero.getByRole("link", { name: "Open screen: Agent conversation" })).toBeVisible();
  const next = hero.getByRole("button", { name: "Next mobile screen" });
  await next.press("ArrowRight");
  const review = hero.getByRole("link", { name: "Open screen: Change review" });
  await review.click();
  await expect(page).toHaveURL(/#case\/screenbench-pureai.*page=review/);
  await expect(page.locator("#case-preview")).toHaveAttribute("src", /pureai\/review\/index\.html/);
  await page.reload();
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(review).toBeFocused();
  const choice = hero.getByRole("button", { name: "Pure AI Native · Plan upgrade", exact: true });
  await choice.click();
  await expect(choice).toHaveAttribute("aria-current", "true");
  const upgrade = hero.getByRole("link", { name: "Open screen: Plan upgrade" });
  await upgrade.click();
  await expect(page).toHaveURL(/#case\/screenbench-pureai.*page=upgrade/);
  await expect(page.locator("#case-preview")).toHaveAttribute("src", /pureai\/upgrade\/index\.html/);
  await page.reload();
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(upgrade).toBeFocused();
  const cases = page.getByRole("region", { name: "Featured cases", exact: true });
  await expect(page.locator(".exhibit")).toBeHidden();
  await page.getByRole("button", { name: "Browse featured cases" }).click();
  await expect(cases.getByRole("heading", { level: 2 })).toBeFocused();
  const mobile = cases.getByRole("region", { name: "Featured mobile screens" });
  const wide = cases.getByRole("region", { name: "Web and desktop" });
  await expect(mobile.locator("[data-hero-slide]")).toHaveCount(4);
  await expect(wide.getByRole("listitem")).toHaveCount(5);
  const track = wide.getByRole("list");
  await wide.getByRole("button", { name: "Next preview" }).click();
  await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  const dashboard = wide.getByRole("link", { name: "Dashboard 01", exact: true });
  await dashboard.click();
  await expect(page).toHaveURL(/#block\/shadcn-dashboard-01/);
  await expect(page.locator("#case-preview")).toHaveAttribute("src", /item=shadcn-dashboard-01/);
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(dashboard).toBeFocused();
  await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);

  const featured = page.getByRole("region", { name: "Featured components" });
  await expect(featured.locator("img")).toHaveCount(3);
  await featured.scrollIntoViewIfNeeded();
  await expect.poll(() => featured.locator("img").evaluateAll((images) =>
    images.every((image) => image.complete && image.naturalWidth > 0),
  )).toBe(true);
  await info.attach("home-and-featured-components", {
    body: await page.screenshot({ fullPage: true, animations: "disabled" }),
    contentType: "image/png",
  });

  await featured.getByRole("link", { name: /Outline icon browser/ }).click();
  await expect(page).toHaveURL(/purpose=content&demo=tabler-icon-browser/);
  await expect(page.locator("[data-component-pick=tabler-icon-browser]")).toBeFocused();
  const trial = page.locator("#component-try-tabler-icon-browser");
  const frame = trial.frameLocator("iframe");
  const search = frame.getByRole("searchbox", { name: "Search icons" });
  await search.fill("missing");
  await expect(frame.getByText("No matching icons.", { exact: true })).toBeVisible();
  await search.fill("star");
  await expect(frame.getByRole("listitem")).toHaveCount(1);
  await trial.getByRole("link", { name: "View source" }).click();
  await expect(page.locator("#code-text")).toContainText("TablerIcons");
});

test("The phone carousel rotates, pauses on hover and hands control to the keyboard", async ({ page }) => {
  await page.clock.install();
  await page.goto("#home?lang=en");
  const hero = page.getByRole("region", { name: "Featured mobile screens" });
  const active = hero.locator('[data-position="current"]');
  await page.locator('[data-home-panel="cases"]').evaluate((el) =>
    el.scrollIntoView({ behavior: "instant", block: "start" }),
  );
  await expect(hero).toBeInViewport({ ratio: 0.8 });
  await expect(hero.getByRole("button", { name: "Pause carousel" })).toBeVisible();
  await expect(active).toHaveAttribute("data-case-page", "chat");
  await page.clock.runFor(6501);
  await expect(active).toHaveAttribute("data-case-page", "review");
  await active.hover();
  await page.clock.runFor(7000);
  await expect(active).toHaveAttribute("data-case-page", "review");
  await page.mouse.move(1, 1);
  await page.clock.runFor(6501);
  await expect(active).toHaveAttribute("data-case-page", "upgrade");
  await hero.getByRole("button", { name: "Pause carousel" }).click();
  await expect(hero.getByRole("button", { name: "Play carousel" })).toBeVisible();
  await page.mouse.move(1, 1);
  await page.clock.runFor(7000);
  await expect(active).toHaveAttribute("data-case-page", "upgrade");
  await hero.getByRole("button", { name: "Play carousel" }).press("Enter");
  await page.clock.runFor(6501);
  await expect(active).toHaveAttribute("data-case-page", "workspaces");
  await page.keyboard.press("Tab");
  await expect(hero.getByRole("button", { name: "Play carousel" })).toBeVisible();
  await page.clock.runFor(7000);
  await expect(active).toHaveAttribute("data-case-page", "workspaces");
  await hero.locator('[data-position="next"]').click();
  await expect(active).toHaveAttribute("data-case-page", "chat");
  await expect(page).toHaveURL(/#home/);
});

test("The carousel resumes autoplay when its stage returns to the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.install();
  await page.goto("#home?lang=en");
  const hero = page.getByRole("region", { name: "Featured mobile screens" });
  const active = hero.locator('[data-position="current"]');
  await expect(active).toHaveAttribute("data-case-page", "chat");

  await expect(hero).not.toBeInViewport({ ratio: 0.15 });
  await page.clock.runFor(14000);
  await expect(active).toHaveAttribute("data-case-page", "chat");

  await page.locator('[data-home-panel="cases"]').evaluate((el) =>
    el.scrollIntoView({ behavior: "instant", block: "start" }),
  );
  await expect(hero).toBeInViewport({ ratio: 0.8 });
  await page.clock.runFor(6800);
  await expect(active).toHaveAttribute("data-case-page", "review");
});

test("Swiping the phone carousel at 320px changes screens without opening a case", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL, viewport: { width: 320, height: 680 }, hasTouch: true, isMobile: true, reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto("#home?lang=zh-CN");
    const hero = page.getByRole("region", { name: "精选手机界面" });
    const active = hero.locator('[data-position="current"]');
    await expect(hero.locator("img:visible")).toHaveCount(3);
    await expect(hero.locator("button[data-hero-index]")).toHaveCount(4);
    await expect(hero.getByRole("button", { name: "播放轮播" })).toBeVisible();
    await active.scrollIntoViewIfNeeded();
    const box = await active.boundingBox();
    const x = box.x + box.width * 0.7;
    const y = box.y + box.height * 0.4;
    const client = await context.newCDPSession(page);
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (const distance of [25, 49, 74]) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove", touchPoints: [{ x: x - distance, y }],
      });
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect(active).toHaveAttribute("data-case-page", "review");
    await expect(page).toHaveURL(/#home/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test("The phone stage supports dragging, keyboard navigation and restoring a screen independently of the wide gallery", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 850 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("#home?lang=en");
  const mobile = page.getByRole("region", { name: "Featured mobile screens" });
  await mobile.scrollIntoViewIfNeeded();
  const track = mobile.locator(".home-hero-screens");
  const box = await track.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 164, y, { steps: 8 });
  await page.mouse.up();
  await expect(page).toHaveURL(/#home/);
  const changeReview = mobile.getByRole("link", { name: "Open screen: Change review" });
  await expect(changeReview).toBeInViewport({ ratio: 0.98 });
  await changeReview.press("ArrowLeft");
  await expect(mobile.getByRole("link", { name: /Agent conversation/ })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(changeReview).toBeFocused();
  await expect(page.getByRole("region", { name: "Web and desktop" }).getByRole("list")).toHaveJSProperty("scrollLeft", 0);
  for (const reload of [false, true]) {
    await changeReview.click();
    await expect(page).toHaveURL(/#case\/screenbench-pureai.*page=review/);
    await expect(page.locator("#case-preview")).toHaveAttribute("src", /pureai\/review\/index\.html/);
    if (reload) {
      // A protocol reload can insert an about:blank entry in Firefox and lose history.state.
      await Promise.all([page.waitForEvent("load"), page.evaluate(() => location.reload())]);
      expect(await page.evaluate(() => performance.getEntriesByType("navigation")[0].type)).toBe("reload");
    }
    await page.locator(".viewer-leading [data-close-viewer]").click();
    await expect(changeReview).toBeFocused();
    await expect(changeReview).toBeInViewport({ ratio: 0.9 });
  }
});

test("Drag across systems, inspect a screen and return from the interactive case", async ({
  page,
}, info) => {
  await page.goto("#home?lang=zh-CN&system=screenbench-pureai");
  const exhibit = page.locator(".exhibit");
  const stage = exhibit.locator("[data-exhibit-stage]");
  const active = exhibit.locator("[data-active] .exhibit-device");
  const opener = exhibit.locator("[data-exhibit-open]");
  await expect(exhibit).toHaveAttribute("data-mode", "lineup");
  await expect(active).toHaveAccessibleName("查看 Pure AI Native");
  await expect(exhibit.locator(".exhibit-gallery")).toHaveCSS(
    "border-radius",
    "0px",
  );
  await expect(active).toHaveCSS("border-radius", "0px");
  const box = await stage.boundingBox();
  expect(box.x).toBe(0);
  expect(box.width).toBe(await page.evaluate(() => innerWidth));
  const x = box.x + box.width * 0.55;
  const y = box.y + box.height * 0.4;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - box.width * 0.2, y, { steps: 10 });
  await expect(stage).toHaveClass(/is-dragging/);
  await page.mouse.up();
  await expect(active).toHaveAccessibleName("查看 数据看板区块");
  await expect(exhibit).toHaveAttribute("data-mode", "lineup");
  await expect(page).toHaveURL(/system=shadcn-dashboard-01/);

  await active.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(active).toBeFocused();
  await expect(active).toHaveAccessibleName("查看 Pure AI Native");
  await page.keyboard.press("Enter");
  await expect(exhibit).toHaveAttribute("data-mode", "inspect");
  await expect(exhibit.locator("[data-exhibit-back]")).toBeFocused();
  await exhibit.getByRole("button", { name: "变更审核", exact: true }).click();
  await expect(active.locator("img")).toHaveAttribute("src", /pureai-review/);
  await expect(opener).toHaveAttribute(
    "href",
    /#case\/screenbench-pureai\?.*page=review/,
  );
  await page.reload();
  await expect(exhibit.locator("[data-exhibit-screen-name]")).toHaveText(
    "变更审核",
  );
  await info.attach("desktop-inspection", {
    body: await page.screenshot({ animations: "disabled" }),
    contentType: "image/png",
  });
  await opener.click();
  await expect(page.locator("#case-preview")).toHaveAttribute(
    "src",
    /pureai\/review\/index.html/,
  );
  await expect(
    page.frameLocator("#case-preview").getByText("PR #142 审核"),
  ).toBeVisible();
  await page.locator('.viewer-resource-nav [data-neighbor="1"]').click();
  await expect(page).toHaveURL(/#block\/shadcn-dashboard-01/);
  await expect(page.locator("#case-preview")).toHaveAttribute(
    "src",
    /item=shadcn-dashboard-01/,
  );
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(exhibit.locator("[data-exhibit-screen-name]")).toHaveText(
    "变更审核",
  );
  await expect(opener).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(exhibit).toHaveAttribute("data-mode", "lineup");
  await expect(active).toBeFocused();
});

test("Touch swipe moves the devices in place and the lineup fits a narrow phone", async ({
  browser,
  baseURL,
}, info) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 320, height: 640 },
    isMobile: true,
    hasTouch: true,
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto("#home?lang=en&system=screenbench-pureai");
    const exhibit = page.locator(".exhibit");
    const stage = exhibit.locator("[data-exhibit-stage]");
    const active = exhibit.locator("[data-active] .exhibit-device");
    await expect(active).toHaveAccessibleName("Inspect Pure AI Native");
    const bounds = await stage.boundingBox();
    const phone = await active.locator("img").boundingBox();
    expect(phone.y).toBeGreaterThan(bounds.y);
    expect(phone.y + phone.height).toBeLessThan(bounds.y + bounds.height);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    await info.attach("mobile-lineup", {
      body: await page.screenshot({ animations: "disabled" }),
      contentType: "image/png",
    });

    const client = await context.newCDPSession(page);
    const x = bounds.x + bounds.width * 0.75;
    const y = bounds.y + bounds.height * 0.5;
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (const distance of [25, 55, 85, 115])
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x - distance, y }],
      });
    await expect(stage).toHaveClass(/is-dragging/);
    expect((await active.locator("img").boundingBox()).x).toBeLessThan(
      phone.x - 30,
    );
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(active).toHaveAccessibleName("Inspect Dashboard 01");
    await expect(exhibit).toHaveAttribute("data-mode", "lineup");
    await expect(exhibit.locator("[data-exhibit-open]")).toHaveAttribute(
      "href",
      /#block\/shadcn-dashboard-01/,
    );
    const index = exhibit.getByRole("group", { name: "Select system" });
    await index.getByRole("button", { name: "Dashboard 01", exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    const workspace = index.getByRole("button", { name: "Team file workspace", exact: true });
    await expect(workspace).toBeFocused();
    await expect(workspace).toHaveAttribute("aria-pressed", "true");
    const [strip, button] = await Promise.all([index.boundingBox(), workspace.boundingBox()]);
    expect(button.x + button.width).toBeLessThanOrEqual(strip.x + strip.width + 1);
  } finally {
    await context.close();
  }
});

test("Later home chapters use real screens and reachable style and prompt links on phones", async ({ page }) => {
  await page.setViewportSize({width: 320, height: 680});
  await page.emulateMedia({reducedMotion: "reduce", colorScheme: "light"});
  await page.goto("#home?lang=zh-CN");
  const chapters = page.locator("[data-home-panel]");
  await expect(chapters).toHaveCount(5);
  for (const chapter of (await chapters.all()).slice(1)) {
    await chapter.evaluate((el) => el.scrollIntoView({block: "start"}));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(chapter).toBeInViewport({ratio: 0.98});
  }
  const styles = page.locator(".style-paths a");
  await expect(styles).toHaveCount(5);
  await expect(page.locator(".style-paths a > svg")).toHaveCount(5);
  await expect(page.locator(".prompt-paths a")).toHaveCount(4);
  await styles.first().focus();
  for (let i = 1; i < 5; i++) await page.keyboard.press("Tab");
  await expect(styles.last()).toBeFocused();
  await expect(styles.last()).toBeInViewport({ratio: 0.98});
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#library.*visual=minimal/);
  await expect(page.locator(".component-row").first()).toBeVisible();
  await page.goBack();
  await page.locator(".prompt-paths a").first().click();
  await expect(page).toHaveURL(/#prompts\/visual-quality/);
});
