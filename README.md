# jean-sass

A Sass toolkit: a CSS reset, a central config (colors, typography, spacings, grid…), CSS variables generated from that config, and functions and mixins to use them.

- [Installation](#installation)
- [Project structure](#project-structure)
- [Configuration](#configuration)
- [Functions](#functions)
- [Mixins](#mixins)
- [Libraries](#libraries)
- [Contributing](#contributing)

## Installation

You need Node.js, a project with a `package.json`, and a bundler that compiles Sass (Vite or webpack). For the Sass CLI, see [Without a bundler](#without-a-bundler).

### 1. Install the packages

```sh
npm install "github:JonathanRixhon/jean-sass#v1"
npm install -D sass
```

The package is not on the npm registry: it is installed from GitHub, but you import it as `@whitecube/jean-sass`.

> This README documents the `v1` branch. `npm install whitecube/jean-sass` installs the upstream `main` branch instead, where `color()` has a different signature and color variables are stored as raw RGB values.

### 2. Generate the Sass files

Run this from the root of your project, with the folder you want your Sass files in:

```sh
npx jean-sass install resources/sass
```

The path is relative to the current folder. Without a path, the command asks for one.

> ⚠️ Run it once. Running it again on the same folder **overwrites** the generated files, including your config.

### 3. Import the entry file

Import `app.scss` from your JavaScript entry file:

```js
// resources/js/app.js
import "../sass/app.scss";
```

With **Vite**, there is nothing else to configure.

With **webpack**, install the loaders:

```sh
npm install -D webpack webpack-cli sass-loader css-loader mini-css-extract-plugin
```

```js
// webpack.config.js
const MiniCssExtractPlugin = require("mini-css-extract-plugin");

module.exports = {
  mode: "production",
  entry: "./resources/js/app.js",
  plugins: [new MiniCssExtractPlugin()],
  module: {
    rules: [
      {
        test: /\.scss$/,
        use: [MiniCssExtractPlugin.loader, "css-loader", "sass-loader"],
      },
    ],
  },
};
```

### 4. Check that it works

Create `resources/sass/parts/_card.scss`:

```scss
@use "@whitecube/jean-sass/tools" as *;

.card {
  padding: spacing("padding.s");
  border-radius: radius("cards");
  color: color("alert.red");
}
```

Add it to `resources/sass/parts/_parts.scss`:

```scss
@use "title";
@use "card";
```

Build your project (`npx vite build` or `npx webpack`). The CSS contains:

```css
.card {
  padding: var(--spacing-padding-s);
  border-radius: var(--radius-cards);
  color: var(--colors-alert-red, #ff1a1a);
}
```

Next, set your own values in the [configuration](#configuration).

### Without a bundler

The Sass CLI only finds npm packages through `pkg:` URLs. In **every** generated file, replace `"@whitecube/jean-sass…"` with `"pkg:@whitecube/jean-sass…"`:

```scss
@use "pkg:@whitecube/jean-sass/tools" as *;
```

Then compile with the Node.js package importer:

```sh
npx sass --pkg-importer=node resources/sass/app.scss public/app.css
```

### Without the generated files

You can also import the package directly:

```scss
@use "@whitecube/jean-sass"; // CSS reset + default config
@use "@whitecube/jean-sass/tools" as *; // functions and mixins

body {
  font-size: rem(18);
}
```

`font-size()`, `line-height()`, `spacing()` and `radius()` return CSS variables. Without the generated `base/_css-vars.scss`, you have to [create those variables](#create-css-varbase-config-unit-false) yourself.

### Troubleshooting

| Error                                                       | Fix                                                                                                                                       |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `Can't find stylesheet to import` on `@whitecube/jean-sass` | With the Sass CLI, follow [Without a bundler](#without-a-bundler). With a bundler, check that `node_modules/@whitecube/jean-sass` exists. |
| `The configuration map doesn't have a … key`                | The key is missing from your config, or `@use "@whitecube/jean-sass"` is not loaded first in `app.scss`.                                  |
| `The … key is not defined`                                  | Add the key to the **default** breakpoint (`desktop`) of that config file.                                                                |

## Project structure

```
resources/sass
├── app.scss              Entry file
├── base
│   ├── _base.scss
│   ├── _css-vars.scss    Creates the CSS variables from the config
│   └── _foundation.scss  Your global rules (body, links…)
├── config
│   ├── _config.scss      Loads every config file
│   ├── _breakpoints.scss
│   ├── _colors.scss
│   ├── _fonts.scss
│   ├── _grid.scss
│   ├── _radius.scss
│   ├── _shadows.scss
│   ├── _spacings.scss
│   ├── _transitions.scss
│   └── _typography.scss
└── parts
    ├── _parts.scss       Loads every part
    └── _title.scss       Example: .title--h1 to .title--h6
```

Keep the order of the imports in `app.scss`: the config has to load before the files that use it, and `import-fonts()` has to come last.

`app.scss` also loads `@whitecube/jean-sass/utility`, which adds two classes:

- `.grid`: displays the grid as a background. Rename it with the `css_class` key of `config/_grid.scss`, or set the key to `false` to remove it.
- `.sro`: hides an element visually but keeps it available to screen readers.

## Configuration

The generated config files are commented out and show the default values. To change some, uncomment the file and edit it:

```scss
// config/_colors.scss
@use "@whitecube/jean-sass/config";

$config: (
  "brand": #3b5bdb,
  "text": (
    "disabled": #cfcfcf,
  ),
);

@include config.merge("colors", $config);
```

Your values are **merged** with the defaults: you only write what you change or add, and the other default values stay.

To **replace** the defaults instead, use `config.replace()`. Only your values are left, so only they become CSS variables:

```scss
// config/_colors.scss
@include config.replace("colors", $config);
```

It also accepts a nested key, such as `"spacings.desktop.gap"`. Everything under the key is removed, so include every value your project still uses. For `breakpoints`, `fonts`, `grid` and `typography`, the package reads some keys itself (`grid.width`, `typography.base-font-size`…): replace a nested key there, such as `"typography.font-sizes"`.

To add your own config file, create it in `config/`, load it in `config/_config.scss` and pick a new key for `config.merge()`.

### Responsive values

`typography`, `spacings` and `radius` have one set of values per breakpoint. Breakpoints are defined in `config/_breakpoints.scss`:

```scss
$config: (
  "default": "desktop",
  // Used outside of any media query
  "breakpoints": (
    "desktop": 1200px,
    "mobile": 640px,
  ),
);
```

Use the same names in the other config files. Values are in pixels, without units, and are converted to `rem`. A key that doesn't change on `mobile` can be left out:

```scss
// config/_typography.scss
$config: (
  "font-sizes": (
    "desktop": (
      "h1": 64,
      "body": 16,
    ),
    "mobile": (
      "h1": 36,
    ),
  ),
);
```

Non-default values apply **below** their breakpoint: here, `mobile` applies under 640px.

### Fonts

1. Put your font files in a folder, for example `resources/fonts`.
2. Declare them in `config/_fonts.scss`:

```scss
@use "@whitecube/jean-sass/config";

$fonts-stack: (
  "inter": (
    "regular": (
      family: "Inter",
      stack: (
        Helvetica,
        Arial,
        sans-serif,
      ),
      weight: 400,
      style: normal,
      file: "inter-regular",
      // Without extension. Default: group-variant
      formats: (
        woff2,
        woff,
      ),
      // Default: eot woff2 woff ttf svg
    ),
  ),
);

$config: (
  "fonts-stack": $fonts-stack,
  "fonts-path": "../fonts/", // With Vite, relative to app.scss
);

@include config.merge("fonts", $config);
```

1. Use the font with the [`font()`](#fontname-variant-regular-properties-family-weight-style) mixin. Only fonts used this way get a `@font-face` rule.

For a single format, keep the trailing comma: `formats: (woff2,)`.

## Functions

Every example below needs this import at the top of the file:

```scss
@use "@whitecube/jean-sass/tools" as *;
```

### Config values

#### `color($keys...)`

Returns a color of `config/_colors.scss` as a CSS variable, with the color itself as fallback. Both syntaxes give the same result:

```scss
.error {
  color: color("alert.red"); // var(--colors-alert-red, #ff1a1a)
  color: color("alert", "red");
}
```

#### `font-size($size)` and `line-height($size)`

Return a value of `config/_typography.scss`.

```scss
.title {
  font-size: font-size("h1"); // var(--fs-h1)
  line-height: line-height("h1"); // var(--lh-h1)
}
```

#### `spacing($key)`

Returns a value of `config/_spacings.scss`.

```scss
.card {
  padding: spacing("padding.s"); // var(--spacing-padding-s)
}
```

#### `radius($size)`

Returns a value of `config/_radius.scss`.

```scss
.card {
  border-radius: radius("cards"); // var(--radius-cards)
}
```

#### `shadow($key)`

Returns a shadow of `config/_shadows.scss` as a CSS variable, with the shadow itself as fallback.

```scss
.card {
  box-shadow: shadow("m"); // var(--shadow-m, 0 4px 12px rgba(0, 0, 0, 0.1))
}
```

A config value can hold several shadows, separated by commas and wrapped in parentheses:

```scss
$config: (
  "card": (
    0 1px 2px rgba(#000000, 0.1),
    0 8px 24px rgba(#000000, 0.1),
  ),
);
```

#### `transition($name)`

Returns an easing of `config/_transitions.scss`.

```scss
.link {
  transition: opacity 0.3s transition("ease-out-quad");
}
```

#### `get-css-var($base, $key)`

Returns any CSS variable created in `base/_css-vars.scss`. It doesn't check that the variable exists.

```scss
.part {
  font-size: get-css-var("fs", "h1"); // var(--fs-h1)
  color: get-css-var("colors", "grey.100"); // var(--colors-grey-100)
}
```

### Units

#### `rem($goal, $root)`

Converts pixels to `rem`. `$root` defaults to `typography.base-font-size` (16).

```scss
.text {
  font-size: rem(34); // 2.125rem
}
```

#### `em($goal, $parent)`

Converts pixels to `em`, based on the font size of the parent (16 by default).

```scss
.text {
  font-size: em(12, 16); // 0.75em
}
```

#### `mid($min, $max, $min-width, $max-width)`

Returns a fluid size between two pixel values, as a `clamp()`. By default it grows from a 320px wide screen up to `grid.width`.

```scss
.text {
  font-size: mid(16, 24);
}
```

#### `rmUnit($var)`

Removes the unit of a number: `rmUnit(16px)` returns `16`.

### Grid

These functions use `config/_grid.scss`. The results below are for the default grid: 12 columns, 1200 wide, gutters of 24.

#### `col($col, $parent)`

Width of `$col` columns, in % of a parent that is `$parent` columns wide. The gutters between the columns are included.

```scss
.parent {
  width: col(8, 12); // 66%
}

.parent .child {
  width: col(2, 8);
}
```

#### `colGut($col, $gut, $colParent, $gutParent)`

Same as `col()`, with **extra** gutters added to the element and to its parent.

```scss
.element {
  // 4 columns and 1 extra gutter, in a parent of 12 columns
  width: colGut(4, 1, 12, 0);
}
```

#### `gutter($parent)`

Width of one gutter, in % of a parent that is `$parent` columns wide.

```scss
.element {
  margin-left: gutter(4); // 6.25%
}
```

#### `fixedCol($col)` and `fixedGut($gut)`

Fixed width of columns or gutters. The result has no unit: wrap it in `rem()` or `em()`.

```scss
.element {
  max-width: rem(fixedCol(4)); // 24rem
  margin-left: rem(fixedGut(4)); // 6rem
}
```

### Strings, lists and maps

| Function                                  | Example                           | Result    |
| ----------------------------------------- | --------------------------------- | --------- |
| `str-replace($string, $search, $replace)` | `str-replace("a.b", ".", "-")`    | `"a-b"`   |
| `str-split($string, $separator)`          | `str-split("a.b", ".")`           | `"a" "b"` |
| `list-concat($list, $separator)`          | `list-concat((a, b), "-")`        | `"a-b"`   |
| `map-deep-get($map, $keys...)`            | `map-deep-get((a: (b: 1)), a, b)` | `1`       |

## Mixins

Same import as the functions:

```scss
@use "@whitecube/jean-sass/tools" as *;
```

### Responsive

#### `mq($from, $until, $and)`

Media queries based on your breakpoints, from [sass-mq](https://github.com/sass-mq/sass-mq).

```scss
.card {
  @include mq($from: "mobile") {
    // 640px and wider
  }

  @include mq($until: "mobile") {
    // Below 640px
  }

  @include mq("mobile", "desktop") {
    // From 640px to just below 1200px
  }
}
```

### Typography

#### `font($name, $variant: regular, $properties: family weight style)`

Adds the `font-*` properties of a font declared in [`config/_fonts.scss`](#fonts).

```scss
.text {
  @include font("inter", "regular");
}

.family-and-weight-only {
  @include font("inter", "regular", family weight);
}
```

```css
.text {
  font-family: "Inter", Helvetica, Arial, sans-serif;
  font-weight: 400;
  font-style: normal;
}
```

#### `import-fonts()`

Adds the `@font-face` rules of the fonts used with `font()`. The generated `app.scss` already calls it.

### CSS variables

The generated `base/_css-vars.scss` already uses both mixins. You need them only to expose your own config.

#### `create-css-var($base, $config, $unit: false)`

Creates one variable per value of a map. Set `$unit` to `"rem"` to convert pixels to `rem`.

```scss
$config: (
  "grey": (
    "000": #ffffff,
    "50": #f8f9fa,
  ),
);

:root {
  @include create-css-var("colors", $config);
}
```

```css
:root {
  --colors-grey-000: #ffffff;
  --colors-grey-50: #f8f9fa;
}
```

#### `create-css-var-responsive($base, $config, $unit: false)`

Same, for a map with one level of [breakpoints](#responsive-values).

```scss
$config: (
  "desktop": (
    "h1": 64,
    "h2": 56,
  ),
  "mobile": (
    "h1": 36,
  ),
);

:root {
  @include create-css-var-responsive("fs", $config, "rem");
}
```

```css
:root {
  --fs-h1: 4rem;
  --fs-h2: 3.5rem;
}
@media (max-width: 39.99em) {
  :root {
    --fs-h1: 2.25rem;
  }
}
```

### Layout

#### `cover($offset1, $offset2, $offset3, $offset4)`

Positions an element in `absolute` over its relative parent. The offsets default to `0` and follow the same order as `padding`: top, right, bottom, left.

```scss
.card__link {
  @include cover();
}
```

#### `aspect-ratio($width, $height)`

Sets a ratio with a `::before` element and the `padding-bottom` technique.

```scss
.video {
  @include aspect-ratio(16, 9);
}
```

#### `respVideoContainer($col, $parent)`

Makes a 16:9 container for an `iframe`, `$col` columns wide in a parent of `$parent` columns.

```scss
.video {
  @include respVideoContainer(6, 12);
}
```

#### `grid($columnColor: tomato, $gutterColor: white, $columns)`

Displays the grid as a background, to check your alignments. `$columns` defaults to `grid.columns`.

```scss
.wrapper {
  @include grid();
}
```

#### `clearfix($w: both)`

Clears the floated children of an element. Accepts `both`, `left` or `right`.

#### `resetFW()`

Resets the `width` and `float` of an element.

### Visibility and shapes

#### `hidden()` and `visible()`

`hidden()` hides an element but keeps it available to screen readers. `visible()` reverts it.

```scss
.skip-link {
  @include hidden();

  &:focus {
    @include visible();
  }
}
```

#### `triangle($dir: right, $w: 20, $h: 20, $color: #000000)`

Draws a triangle with borders. Directions: `top`, `topRight`, `right`, `bottomRight`, `bottom`, `bottomLeft`, `left`, `topLeft`.

```scss
.tooltip::after {
  content: "";
  @include triangle(bottom, 20, 40, red);
}
```

#### `clickableTransparentBg()`

Adds a transparent background image, to make an empty block clickable in old versions of Internet Explorer.

## Libraries

### Config

Reads and writes the global config. Keys use the dotted syntax.

```scss
@use "@whitecube/jean-sass/config";

// Merge a map into a top-level key, and keep the other values
@include config.merge(
  "grid",
  (
    "width": 1400,
  )
);

// Set a single value
@include config.set("grid.width", 1400);

// Replace a map, and drop the other values
@include config.replace(
  "spacings.desktop.gap",
  (
    "s": 16,
    "m": 24,
  )
);

.element {
  // Read a value. Fails if the key doesn't exist
  max-width: config.get("grid.width") * 1px;

  // Check if a key exists
  @if config.exist("grid.width") {
    margin: auto;
  }
}
```

`config.get("*")` returns the whole config.

### Easings

The easings are also available as variables in the tools, for example `$ease-out-quad`.

## Contributing

```sh
git clone -b v1 git@github.com:JonathanRixhon/jean-sass.git
cd jean-sass
npm install
npm test
```

`npm test` compiles `tests/sass/app.scss`: it fails if something doesn't compile, but it doesn't compare the output. A pre-commit hook runs it, then formats the staged files with Prettier.
