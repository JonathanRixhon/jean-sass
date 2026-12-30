const assert = require("node:assert");
const path = require("node:path");
const sass = require("sass");

const { css } = sass.compileString(
  `
  @use "index";
  @use "lib/config";
  @use "tools/tools" as *;

  @include config.merge("breakpoints", ("breakpoints": ("tablet": 900px, "small": 400px)));

  :root {
    @include create-css-var-responsive(
      "fs",
      ("desktop": (a: 40), "small": (a: 10), "tablet": (a: 30), "mobile": (a: 20))
    );
  }
  `,
  { loadPaths: [path.join(__dirname, "../src/sass")] },
);

// Largest breakpoint first, so that smaller ones override it
assert.deepStrictEqual(css.match(/--fs-a: \d+|max-width: [\d.]+em/g), [
  "--fs-a: 40",
  "max-width: 56.24em",
  "--fs-a: 30",
  "max-width: 39.99em",
  "--fs-a: 20",
  "max-width: 24.99em",
  "--fs-a: 10",
]);
