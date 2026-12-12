import { expect, test } from "@playwright/test";

// Engine smoke (scaffold-rx1.2.16): the APG listbox key behaviour and the native
// dialog Escape close, run in every project (chromium, firefox, webkit). The page
// is set inline so the check exercises the engine, not a build server.
const listboxHtml = `
<div id="lb" role="listbox" tabindex="0" aria-activedescendant="o1">
  <div id="o1" role="option" aria-selected="false">Alpha</div>
  <div id="o2" role="option" aria-selected="false">Gamma</div>
</div>
<script>
  const lb = document.getElementById("lb");
  let active = 0;
  const opts = [...lb.querySelectorAll("[role=option]")];
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") active = Math.min(opts.length - 1, active + 1);
    if (e.key === "ArrowUp") active = Math.max(0, active - 1);
    lb.setAttribute("aria-activedescendant", opts[active].id);
  });
</script>`;

test("listbox ArrowDown moves aria-activedescendant", async ({ page }) => {
  await page.setContent(listboxHtml);
  await page.locator("#lb").focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#lb")).toHaveAttribute("aria-activedescendant", "o2");
});

test("native dialog closes on Escape", async ({ page }) => {
  await page.setContent(`<dialog id="d"><button>OK</button></dialog>`);
  await page.evaluate(() => (document.getElementById("d") as HTMLDialogElement).showModal());
  await expect(page.locator("#d")).toHaveJSProperty("open", true);
  await page.keyboard.press("Escape");
  await expect(page.locator("#d")).toHaveJSProperty("open", false);
});
