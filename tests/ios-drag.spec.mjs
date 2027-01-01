import { test, expect } from "@playwright/test";
const demo = (name) =>
  "examples/ui-market/index.html?embed=1&lang=en&item=react-glass-drag-" + name;
test.use({
  viewport: { width: 320, height: 260 },
  isMobile: true,
  hasTouch: true,
});

async function startDrag(page, element, from, to) {
  await element.waitFor();
  const { x, y, width, height } = await element.boundingBox();
  const events = await page.context().newCDPSession(page);
  const point = ([u, v = 0.5]) => ({ x: x + width * u, y: y + height * v });
  const a = point(from),
    b = point(to);
  const send = (type, touchPoints = []) =>
    events.send("Input.dispatchTouchEvent", { type, touchPoints });
  await send("touchStart", [a]);
  for (let step = 1; step <= 10; step++) {
    await send("touchMove", [
      {
        x: a.x + ((b.x - a.x) * step) / 10,
        y: a.y + ((b.y - a.y) * step) / 10,
      },
    ]);
  }
  return async (type = "touchEnd") => {
    await send(type);
    await events.detach();
  };
}

test("Workout switches on release, supports reversing a drag, cancel and keys", async ({
  page,
}) => {
  await page.goto(demo("segments"));
  const choices = page.getByRole("radiogroup");
  const run = page.getByRole("radio", { name: "Run" });
  await expect(run).toBeChecked();
  const cancel = await startDrag(page, choices, [0.5], [0.1]);
  await cancel("touchCancel");
  await expect(run).toBeChecked();
  const end = await startDrag(page, choices, [0.5], [0.87]);
  await expect(run).toBeChecked();
  await end();
  await expect(page.locator("output")).toContainText("18.5");
  const back = await startDrag(page, choices, [0.83], [0.11]);
  await back();
  await expect(page.locator("output")).toContainText("3.12");
  await page.getByRole("radio", { name: "Walk" }).press("ArrowRight");
  await expect(run).toBeChecked();
});

test("Sky lens grows beyond its rail and follows the finger before committing", async ({
  page,
}) => {
  await page.goto(demo("sky"));
  const group = page.getByRole("radiogroup"),
    sunset = page.getByRole("radio", { name: "Sunset" });
  await sunset.tap();
  await expect(sunset).toBeChecked();
  const rail = await group.boundingBox();
  const end = await startDrag(page, group, [0.75], [0.26]);
  const glass = group.locator(":scope > [data-glass]");
  await expect
    .poll(async () => {
      const r = await glass.boundingBox();
      return (
        !!r &&
        r.x + r.width / 2 < rail.x + rail.width * 0.43 &&
        r.height > rail.height
      );
    })
    .toBe(true);
  await expect(page.locator("output")).toHaveText("18:46");
  await end();
  await expect(page.locator("output")).toHaveText("06:12");
  await page.getByRole("radio", { name: "Sunrise" }).press("ArrowRight");
  await expect(sunset).toBeChecked();
  await sunset.press("End");
  await expect(sunset).toBeChecked();
});

test("Floating weather tabs and Focus switch commit finger drags and keyboard changes", async ({
  page,
}) => {
  await page.goto(demo("weather"));
  const nav = page.getByRole("navigation");
  const end = await startDrag(page, nav, [0.18], [0.84]);
  await expect(nav.locator(":scope > [data-glass]")).toBeVisible();
  await end();
  await expect(page.locator("output")).toHaveText("26°");
  await page.getByRole("button", { name: "Day 3" }).press("ArrowLeft");
  await expect(page.locator("output")).toHaveText("18°");
  await page.goto(demo("switch"));
  const control = page.getByRole("switch");
  const drop = await startDrag(page, control, [0.72], [0.13]);
  await expect(control).toHaveClass(/lifted/);
  await drop();
  await expect(control).not.toBeChecked();
  await control.press("Space");
  await expect(page.locator("output")).toHaveText("Alerts silenced");
});

test("Magnifier follows both coordinates and keeps keyboard zoom without refraction in reduced motion", async ({
  page,
}) => {
  await page.goto(demo("lens"));
  const lens = page.getByRole("group", { name: "Map magnifier" });
  const initial = await lens.boundingBox();
  await expect(lens.locator("filter")).not.toHaveCount(0);
  const end = await startDrag(page, lens, [0.5, 0.5], [0.09, 0.78]);
  const held = await lens.boundingBox();
  expect(held.x).toBeLessThan(initial.x - 30);
  expect(held.y).toBeGreaterThan(initial.y + 20);
  await end();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(lens.locator("filter")).toHaveCount(0);
  const before = await lens.boundingBox();
  await lens.press("Shift+ArrowRight");
  await expect
    .poll(async () => (await lens.boundingBox()).x - before.x)
    .toBeCloseTo(50, 0);
  await expect(lens.locator(".lg-lens-scene")).toHaveCSS("scale", "1.85");
});

test("Color follows the wheel and responds to hue and saturation keys", async ({
  page,
}) => {
  await page.goto(demo("color"));
  const wheel = page.getByRole("slider"),
    sample = page.locator("output");
  const end = await startDrag(page, wheel, [0.78, 0.5], [0.5, 0.5]);
  await end();
  await expect(sample).toHaveText(/^#F[A-F0-9]F[A-F0-9]F[A-F0-9]$/);
  await wheel.press("ArrowUp");
  await expect(sample).not.toHaveText("#FFFFFF");
  const before = await wheel.getAttribute("aria-valuenow");
  await wheel.press("ArrowRight");
  await expect(wheel).not.toHaveAttribute("aria-valuenow", before);
});

test("Spacing separates the two glass surfaces and stepped type scales at the track ends", async ({
  page,
}) => {
  for (const [name, value] of [
    ["merge", "86 px"],
    ["size", "30 pt"],
  ]) {
    await page.goto(demo(name));
    const track = page.locator("[data-lg-slider]");
    const end = await startDrag(
      page,
      track,
      [name === "merge" ? 0.16 : 0.5],
      [0.99],
    );
    await end();
    await expect(page.locator("output")).toHaveText(value);
    const slider = page.getByRole("slider");
    await expect
      .poll(async () => {
        const knob = await slider.boundingBox(),
          rail = await track.boundingBox();
        return Math.abs(knob.x + knob.width - rail.x - rail.width);
      })
      .toBeLessThan(2);
    if (name === "merge") {
      await expect(page.locator(".ld-drops")).toHaveCSS("gap", "86px");
      await slider.press("Home");
      await expect(page.locator(".ld-drops")).toHaveCSS("gap", "0px");
    } else {
      await slider.press("ArrowLeft");
      await expect(page.locator(".ld-size p")).toHaveCSS("font-size", "28px");
    }
  }
});

test("Wave slider updates under the lens, rolls back on cancel and clamps at the edge", async ({
  page,
}) => {
  await page.goto(demo("wave"));
  const slider = page.getByRole("slider");
  const thumb = slider.locator(".gl-thumb");
  const initial = await thumb.boundingBox();
  const cancel = await startDrag(page, slider, [0.43], [0.8]);
  await expect
    .poll(async () => (await thumb.boundingBox()).width)
    .toBeGreaterThan(initial.width);
  await expect(page.locator("output")).not.toHaveText("42%");
  await cancel("touchCancel");
  await expect(page.locator("output")).toHaveText("42%");
  const end = await startDrag(page, slider, [0.43], [1.05]);
  await end();
  await expect(page.locator("output")).toHaveText("100%");
  await slider.press("ArrowLeft");
  await expect(page.locator("output")).toHaveText("99%");
});

test("The sheet follows its handle and supports cancellation, two stops and focus return", async ({
  page,
}) => {
  await page.goto(demo("sheet"));
  const button = page.getByRole("button", { name: "Departures" });
  const dialog = page.getByRole("dialog", { name: "Departures" });
  const handle = dialog.locator(".grab");
  await button.press("Enter");
  await expect(dialog).toHaveCSS("height", "106px");
  await handle.tap({ trial: true });
  const cancel = await startDrag(page, handle, [0.5], [0.5, -2.5]);
  await expect
    .poll(async () => (await dialog.boundingBox()).height)
    .toBeGreaterThan(145);
  await cancel("touchCancel");
  await expect(dialog).toHaveCSS("height", "106px");
  await handle.tap({ trial: true });
  const end = await startDrag(page, handle, [0.5], [0.5, -4.6]);
  await end();
  await expect(dialog).toHaveCSS("height", "236px");
  await page.getByRole("button", { name: "Collapse" }).press("Enter");
  await expect(dialog).toHaveCSS("height", "106px");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
  await button.tap();
  await expect(dialog).toHaveCSS("height", "106px");
  await handle.tap({ trial: true });
  const down = await startDrag(page, handle, [0.5], [0.5, 4]);
  await down();
  await expect(dialog).toBeHidden();
});

test("Scenic tabs preview touch, roll back a cancelled scrub and keep reduced motion usable", async ({
  page,
}) => {
  await page.goto(demo("tabbar"));
  const nav = page.getByRole("navigation", { name: "Landscapes" });
  const peaks = nav.getByRole("button", { name: "Peaks" });
  const stars = nav.getByRole("button", { name: "Stars" });
  const lens = nav.locator(".lgtb-lens");
  const cancel = await startDrag(page, nav, [0.375], [0.875]);
  await expect(stars).toHaveAttribute("data-held", "true");
  await expect(peaks).toHaveAttribute("aria-current", "page");
  await cancel("touchCancel");
  await expect(lens).toHaveAttribute("data-elevated", "false");
  await expect(page.locator("output")).toHaveText("Lake Louise");
  const release = await startDrag(page, nav, [0.375], [0.875]);
  await release();
  await expect(stars).toHaveAttribute("aria-current", "page");
  await expect(page.locator("output")).toHaveText("Lake Tekapo");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const back = await startDrag(page, nav, [0.875], [0.12]);
  await expect(lens).toHaveCSS("height", "106px");
  await back();
  await expect(lens).toHaveCSS("height", "54px");
  await expect(page.locator("output")).toHaveText("Big Sur");
  await peaks.tap();
  await expect(page.locator("output")).toHaveText("Lake Louise");
});
