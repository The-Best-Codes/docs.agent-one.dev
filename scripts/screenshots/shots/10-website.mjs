// Real screenshots of www.agent-one.dev and www.modeldirectory.dev.
const viewport = { width: 1200, height: 800 };
const tallViewport = { width: 1200, height: 1000 };

async function dismissConsent(page) {
  await page
    .getByRole("button", { name: "Reject All" })
    .click({ timeout: 4000 })
    .catch(() => {});
}

async function scrollTo(page, locator, offset = 110) {
  await locator.first().evaluate((el, offset) => {
    window.scrollTo(
      0,
      el.getBoundingClientRect().top + window.scrollY - offset,
    );
  }, offset);
  await page.waitForTimeout(400);
}

// The download page shows one platform at a time, picked from the browser. `name` is the
// platform's button under "Not on ...?", which switches to it.
function downloadShot(os, name, annotate) {
  return {
    id: `installation/download-${os}`,
    url: "https://www.agent-one.dev/download",
    viewport: tallViewport,
    settle: 2500,
    prepare: async (page) => {
      await dismissConsent(page);
      await page
        .getByRole("button", { name, exact: true })
        .click({ timeout: 3000 })
        .catch(() => {});
      await page.waitForTimeout(1200);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(400);
    },
    annotate,
    textured: true,
    crop: async (page, h) => {
      const r = await h.rect(
        [page.getByText(/^Version \d/), page.getByText(/^Need help\?/)],
        0,
      );
      return { x: 0, y: r.y - 64, width: 1200, height: r.height + 64 + 48 };
    },
  };
}

const otherDownload = (page, name) =>
  page.getByRole("link", { name, exact: true });

export default [
  { ...downloadShot("macos", "Mac"), id: "installation/download-macos-plain" },
  downloadShot("macos", "Mac", async (page, h) => [
    await h.pin(
      page.getByRole("link", { name: "Download Apple Silicon (.dmg)" }),
      "1",
      { anchor: "l", leader: 44 },
    ),
    await h.pin(otherDownload(page, "Intel (.dmg)"), "2", {
      anchor: "r",
      leader: 44,
    }),
  ]),
  downloadShot("windows", "Windows", async (page, h) => [
    await h.pin(page.getByRole("link", { name: /Microsoft Store/ }), "1", {
      anchor: "l",
      leader: 44,
    }),
    await h.pin(otherDownload(page, "Installer (.exe)"), "2", {
      anchor: "r",
      leader: 44,
    }),
  ]),
  downloadShot("linux", "Linux", async (page, h) => [
    await h.pin(page.getByRole("link", { name: "Download AppImage" }), "1", {
      anchor: "l",
      leader: 44,
    }),
    await h.pin(otherDownload(page, ".deb (Debian/Ubuntu)"), "2", {
      anchor: "b",
      leader: 30,
    }),
    await h.pin(otherDownload(page, ".rpm (Fedora/RHEL)"), "3", {
      anchor: "r",
      leader: 44,
    }),
  ]),
  {
    id: "account/pricing",
    url: "https://www.agent-one.dev/pricing",
    viewport: { width: 1360, height: 1300 },
    settle: 2500,
    prepare: async (page) => {
      await dismissConsent(page);
      await scrollTo(
        page,
        page.getByRole("heading", { name: "Free", exact: true }),
        200,
      );
    },
    crop: async (page, h) =>
      h
        .rect(
          page
            .getByRole("heading", { name: "Free", exact: true })
            .locator("xpath=ancestor::section[1]"),
          0,
        )
        .then((r) => ({ ...r, height: r.height + 28 })),
  },
  {
    id: "extensions/browse",
    textured: true,
    url: "https://www.agent-one.dev/extensions",
    viewport: tallViewport,
    settle: 3000,
    prepare: dismissConsent,
    annotate: async (page, h) => [
      await h.pin(page.getByPlaceholder("Search extensions"), "1", {
        anchor: "b",
        leader: 22,
      }),
      await h.pin(
        page
          .getByLabel("Categories")
          .getByText("Productivity", { exact: true }),
        "2",
        { anchor: "b", leader: 22 },
      ),
      await h.pin(
        await h.text(page.getByRole("heading", { name: "Notion" }).first()),
        "3",
        { anchor: "t", leader: 14 },
      ),
    ],
  },
  {
    id: "extensions/website-install",
    textured: true,
    url: "https://www.agent-one.dev/extensions/linear",
    viewport,
    settle: 3500,
    prepare: dismissConsent,
    annotate: async (page, h) => [
      await h.pin(
        page.getByRole("link", { name: "Install in AgentOne" }),
        "1",
        {
          anchor: "l",
          leader: 30,
        },
      ),
    ],
  },
  {
    id: "models/model-directory-home",
    url: "https://www.modeldirectory.dev/",
    viewport,
    settle: 2500,
    frame: "browser",
    annotate: async (page, h) => [
      await h.pin(
        page
          .getByRole("banner")
          .getByRole("link", { name: "Models", exact: true })
          .or(
            page
              .getByRole("navigation")
              .getByRole("link", { name: "Models", exact: true }),
          )
          .first(),
        "1",
        { anchor: "b" },
      ),
      await h.pin(
        page
          .getByRole("banner")
          .getByRole("link", { name: "Providers", exact: true })
          .or(
            page
              .getByRole("navigation")
              .getByRole("link", { name: "Providers", exact: true }),
          )
          .first(),
        "2",
        { anchor: "b" },
      ),
      await h.pin(
        page
          .getByText(/Search models, provider/)
          .first()
          .locator(".."),
        "3",
        { anchor: "b", leader: 19 },
      ),
    ],
    crop: async (page, h) => {
      const chips = await h.rect(
        page.getByText("Most widely available models").locator(".."),
        0,
      );
      return { x: 0, y: 0, width: 1200, height: chips.y + chips.height + 64 };
    },
  },
  {
    id: "models/model-directory-list",
    url: "https://www.modeldirectory.dev/list",
    viewport: { width: 1360, height: 820 },
    settle: 4000,
    prepare: async (page) => {
      await page.getByPlaceholder(/Filter table rows/).fill("claude sonnet 5");
      // Keep the columns that fit, so the table ends on a real column edge instead of a fade.
      await page.addStyleTag({
        content:
          "table th:nth-child(n+8), table td:nth-child(n+8) { display: none !important; } table { width: 100% !important; } div.pointer-events-none.absolute.z-20 { display: none !important; }",
      });
      await page.waitForTimeout(1500);
    },
    crop: async (page, h) => {
      const rows = await h.visible(page.locator("tbody tr"), page, 60);
      const last = await h.rect(rows[Math.min(rows.length, 8) - 1], 0);
      const title = await h.rect(
        page.getByRole("heading", { name: "All AI models" }),
        0,
      );
      return {
        x: 0,
        y: title.y - 10,
        width: 1360,
        height: last.y + last.height + 1 - (title.y - 10),
      };
    },
  },
];
