import { test, expect } from "@playwright/test";

const preview = (id) =>
  "examples/ui-market/index.html?embed=1&lang=en&item=react-glass-ios-" + id;
const button = (page, name) => page.getByRole("button", { name, exact: true });

test.use({ viewport: { width: 320, height: 260 } });

test("Activity rings, battery selection and live activity reflect sample values", async ({
  page,
}) => {
  await page.goto(preview("rings"));
  await expect(page.getByRole("img")).toHaveAttribute(
    "aria-label",
    /Exercise: 123%/,
  );
  await page.getByRole("button").press("Space");
  await expect(page.getByRole("img")).toHaveAttribute(
    "aria-label",
    /Exercise: 77%/,
  );
  await page.goto(preview("gauge"));
  await button(page, "Headphones").click();
  await expect(page.getByRole("meter", { name: "Headphones" })).toHaveAttribute(
    "aria-valuenow",
    "18",
  );
  await page.goto(preview("activity"));
  await page.getByRole("button").click();
  await expect(page.getByRole("button")).toContainText("Ready for pickup");
  await page.getByRole("button").press("Enter");
  await expect(page.getByRole("button")).toContainText("Order received");
});

test("Control Center tiles, grouped settings and folder disclosures stay independent", async ({
  page,
}) => {
  await page.goto(preview("quick"));
  await button(page, "Airplane mode").click();
  await expect(button(page, "Cellular")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(button(page, "Wi-Fi")).toHaveAttribute("aria-pressed", "true");
  await button(page, "Cellular").press("Space");
  await expect(button(page, "Airplane mode")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.goto(preview("settings"));
  const airplane = page.getByRole("switch");
  const wifi = page.getByRole("button", { name: /Wi-Fi/ });
  await airplane.click();
  await expect(wifi).toBeDisabled();
  await airplane.press("Space");
  await expect(wifi).toContainText("Studio");
  await wifi.click();
  await expect(wifi).toContainText("Off");
  await page.goto(preview("disclosure"));
  await button(page, "Shared").press("Enter");
  await expect(button(page, "On My Phone")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(page.getByRole("region")).toContainText("Poster draft");
});

test("Phone swipes, early release, confirmation and long press", async ({
  browser,
}) => {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 280 },
  });
  try {
    const client = await page.context().newCDPSession(page);
    async function drag(target, from, to, pauseBeforeRelease = false) {
      await target.waitFor();
      const rect = await target.boundingBox();
      const point = (offset) => [
        { x: rect.x + rect.width * offset, y: rect.y + rect.height / 2 },
      ];
      const touch = (type, touchPoints = []) =>
        client.send("Input.dispatchTouchEvent", { type, touchPoints });
      await touch("touchStart", point(from));
      for (let step = 1; step <= 8; step++)
        await touch("touchMove", point(from + ((to - from) * step) / 8));
      // Contrast a deliberate release with the fast flick below.
      if (pauseBeforeRelease) await page.waitForTimeout(150);
      await touch("touchEnd");
    }
    await page.goto(preview("swipe"));
    await drag(page.getByRole("listitem"), 0.93, 0.04);
    await expect(page.getByRole("status")).toHaveText("Archived");
    await button(page, "Undo").tap();
    await expect(page.getByRole("listitem")).toBeVisible();
    await drag(page.getByRole("listitem"), 0.93, 0.04, true);
    await button(page, "Undo").tap();
    await expect(page.getByRole("listitem")).toBeVisible();
    await page.goto(preview("confirm"));
    const track = page.locator(".lg-slide");
    await drag(track, 0.1, 0.34);
    await expect(button(page, "Slide to end ride")).toBeVisible();
    await expect
      .poll(async () =>
        Math.round(
          (await track.locator("button").boundingBox()).x -
            (await track.boundingBox()).x,
        ),
      )
      .toBeLessThan(9);
    await drag(track, 0.1, 0.96);
    await expect(page.getByRole("heading")).toHaveText("Ride ended");
    await button(page, "Try again").tap();
    await expect(track).toBeVisible();
    await page.goto(preview("context"));
    const note = button(page, "Trip checklist");
    await note.waitFor();
    const rect = await note.boundingBox();
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: rect.x + 20, y: rect.y + 23 }],
    });
    await expect(page.getByRole("menu")).toBeVisible();
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await page.getByRole("menuitem", { name: "Pin", exact: true }).tap();
    await expect(page.getByRole("menu")).toBeHidden();
    await expect(
      page.locator(".ig-note").first().locator('[aria-label="Pinned"]'),
    ).toBeVisible();
  } finally {
    await page.close();
  }
});

test("Arrow keys expose both row actions and Escape closes the buttons", async ({
  page,
}) => {
  await page.goto(preview("swipe"));
  const row = page.getByRole("button", { name: /Photo Club/ });
  await row.press("ArrowRight");
  await expect(button(page, "Mark read")).toBeFocused();
  await page.keyboard.press("Enter");
  await row.press("ArrowRight");
  await expect(button(page, "Mark unread")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(row).toBeFocused();
  await row.press("ArrowLeft");
  await expect(button(page, "Archive")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Archived");
});

test("Album tab collapse and FreeDesignMD menu and toolbar keyboard actions", async ({
  page,
}) => {
  await page.goto(preview("dock"));
  await page.getByRole("tab", { name: "Places" }).click();
  await button(page, "Collapse").click();
  await button(page, "Show tabs").click();
  await expect(page.getByRole("tab", { name: "Places" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.goto(preview("menu"));
  await button(page, "Sort").press("Enter");
  await page.getByRole("menuitem", { name: "Size" }).click();
  await expect(page.getByRole("listitem").first()).toContainText("Pine");
  await page.goto(preview("toolbar"));
  await button(page, "Bold").press("ArrowRight");
  await expect(button(page, "Italic")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.locator(".ig-toolbar p")).toHaveCSS("font-style", "italic");
});

test("Playback skips, mute and seek remain local", async ({ page }) => {
  await page.goto(preview("media"));
  const seek = page.getByRole("slider", { name: "Seek" });
  await button(page, "Forward 10 seconds").click();
  await expect(seek).toHaveValue("37");
  await button(page, "Mute").click();
  await expect(page.getByRole("slider", { name: "Volume" })).toHaveValue("0");
  await button(page, "Play").click();
  await expect(seek).not.toHaveValue("37");
  await button(page, "Pause").click();
  await seek.press("End");
  await button(page, "Play").click();
  await expect(seek).toHaveValue("0");
});

test("App progress can be interrupted and opened locally", async ({ page }) => {
  await page.goto(preview("download"));
  await button(page, "Get").click();
  await page.getByRole("button", { name: /Stop download/ }).click();
  await button(page, "Get").click();
  await button(page, "Open").click();
  await button(page, "Back to store").click();
  await expect(button(page, "Get")).toBeVisible();
});

test("Half-star keyboard input and drawing undo, preview and reset", async ({
  page,
}) => {
  await page.goto(preview("rating"));
  await page.getByRole("radio", { checked: true }).press("ArrowRight");
  await expect(page.locator("output")).toHaveText("4 / 5");
  await page.goto(preview("ink"));
  const pad = page.getByRole("img");
  await pad.waitFor();
  const { x, y } = await pad.boundingBox();
  const draw = async () => {
    await page.mouse.move(x + 40, y + 50);
    await page.mouse.down();
    await page.mouse.move(x + 140, y + 80, { steps: 12 });
    await page.mouse.up();
  };
  await draw();
  await button(page, "Undo").click();
  await expect(button(page, "Preview")).toBeDisabled();
  await draw();
  await button(page, "Preview").click();
  await expect(page.getByAltText("Drawing preview")).toHaveAttribute(
    "src",
    /^data:image/,
  );
  await button(page, "Draw again").click();
  await expect(button(page, "Preview")).toBeDisabled();
});

test("Stopwatch laps and countdown can pause and reset", async ({ page }) => {
  await page.goto(preview("stopwatch"));
  await button(page, "Start").click();
  await button(page, "Lap").click();
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await button(page, "Stop").click();
  await button(page, "Reset").click();
  await expect(page.getByRole("timer")).toHaveText("00:00.00");
  await page.goto(preview("countdown"));
  await button(page, "Start").click();
  await expect(page.getByRole("timer")).not.toHaveText("0:30");
  await button(page, "Pause").click();
  await button(page, "Cancel").click();
  await expect(page.getByRole("timer")).toHaveText("0:30");
});
