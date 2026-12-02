import { expect, test } from "@playwright/test";

test("The home index selects a case and featured components open ready to try", async ({
  page,
}, info) => {
  await page.goto("#home?lang=en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Good interfaces are worth opening up.",
  );
  const cases = page.getByRole("region", { name: "Featured cases", exact: true });
  await expect(page.locator(".exhibit")).toBeHidden();
  await page.getByRole("button", { name: "Browse featured cases" }).click();
  await expect(cases.getByRole("heading")).toBeFocused();
  await expect(cases.getByRole("listitem")).toHaveCount(6);
  await cases.getByRole("link", { name: "Bloom" }).click();
  const stage = page.locator("[data-exhibit-stage]");
  await expect(stage.locator("[data-active] button")).toBeFocused();
  const selector = page.getByRole("group", { name: "Select system" });
  const bloom = selector.getByRole("button", { name: "Bloom", exact: true });
  await bloom.click();
  await expect(bloom).toHaveAttribute("aria-pressed", "true");
  await expect(stage.locator("[data-active] button")).toHaveAccessibleName("Inspect Bloom");
  await expect(page).toHaveURL(/system=bloom/);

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

  await featured.getByRole("link", { name: /Newsletter CTA/ }).click();
  await expect(page).toHaveURL(/purpose=input&demo=atlas-pattern-cta/);
  await expect(page.locator("[data-component-pick=atlas-pattern-cta]")).toBeFocused();
  const trial = page.locator("#component-try-atlas-pattern-cta");
  const frame = trial.frameLocator("iframe");
  const email = frame.getByRole("textbox", { name: "Email" });
  await email.fill("invalid");
  await frame.getByRole("button", { name: "Subscribe" }).click();
  expect(await email.evaluate((input) => input.validity.typeMismatch)).toBe(true);
  await email.fill("reader@example.com");
  await frame.getByRole("button", { name: "Subscribe" }).click();
  await expect(frame.getByRole("status")).toHaveText("Demo subscription confirmed.");
  await trial.getByRole("link", { name: "View source" }).click();
  await expect(page.locator("#code-text")).toContainText("SubscriptionCTA");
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
  await expect(active).toHaveAccessibleName("查看 Bloom");
  await expect(exhibit).toHaveAttribute("data-mode", "lineup");
  await expect(page).toHaveURL(/system=bloom/);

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
  await expect(page).toHaveURL(/#case\/bloom/);
  await expect(page.locator("#case-preview")).toHaveAttribute(
    "src",
    /style=bloom/,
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
    await expect(active).toHaveAccessibleName("Inspect Bloom");
    await expect(exhibit).toHaveAttribute("data-mode", "lineup");
    await expect(exhibit.locator("[data-exhibit-open]")).toHaveAttribute(
      "href",
      /#case\/bloom\?.*page=home/,
    );
    const index = exhibit.getByRole("group", { name: "Select system" });
    await index.getByRole("button", { name: "Bloom", exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    const morrow = index.getByRole("button", { name: "Morrow", exact: true });
    await expect(morrow).toBeFocused();
    await expect(morrow).toHaveAttribute("aria-pressed", "true");
    const [strip, button] = await Promise.all([index.boundingBox(), morrow.boundingBox()]);
    expect(button.x + button.width).toBeLessThanOrEqual(strip.x + strip.width + 1);
  } finally {
    await context.close();
  }
});
