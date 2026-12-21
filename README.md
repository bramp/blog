# bramp.net blog

Source for [blog.bramp.net](https://blog.bramp.net), built with Hugo and deployed via GitHub Pages.

by Andrew Brampton ([bramp.net](https://bramp.net)) (c) 2006-2026

[!["Buy Me A Coffee"](https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png)](https://www.buymeacoffee.com/bramp)

[![Test](https://github.com/bramp/blog/actions/workflows/test.yml/badge.svg)](https://github.com/bramp/blog/actions/workflows/test.yml)

[Live Site](https://blog.bramp.net) | [Source](https://github.com/bramp/blog)

---

## Overview

Static site built with Hugo (written in Go), hosted on GitHub Pages with HTTPS, and styled with a clean, lightweight HTML design.

## Dependencies

This project uses a locked Hugo version defined in `.hugo-version`.

```bash
# Verify Hugo version
./hugo.sh version

# Install Node.js devDependencies (Playwright, ESLint, Prettier, TypeScript)
make install

# Install goredirects (for Go vanity import redirects)
go install bramp.net/goredirects@latest
```

## Common Commands

```bash
make install          # Install locked npm dependencies (npm ci)
make watch            # Preview locally with Hugo live reload
make build            # Build minified site with Hugo and generate goredirects
make test-ci          # Run format-check, lint, typecheck, build, and Playwright tests
make fix              # Auto-fix ESLint and Prettier issues
make upgrade          # Update npm dependencies
make check-upgrade    # List outdated npm dependencies
make check-live-urls  # Verify live CDN redirects via ./test_urls.sh
```

## New Article

```bash
# Create a new post
./hugo.sh new post/$(date +%Y-%m-%d)-the-title.md

# Preview locally
make watch

# Verify before pushing
make test-ci

# Once done, commit and push to main.
# GitHub Actions will automatically test, build, and deploy the site.
git add content/post/...
git commit -m "Add new post"
git push origin main
```

## Tables

The Bootstrap CSS requires that all tables have a `class="table"` added to them. It's an inconvenience, so we have a Hugo shortcode to handle this. Please use the syntax:

```markdown
{{<table "table">}}

| Your | Table |
| ---- | ----- |
| Goes | Here  |

{{</table>}}
```

or any of the [other styles](https://bootstrapdocs.com/v3.2.0/docs/css/#tables), such as `{{<table "table table-striped table-hover table-condensed table-bordered">}}`.

## Resize Images

```bash
# Ensure the images are at a reasonable size (720px wide by whatever height)
convert orig.png -resize 720x resize.png

# Consider retina displays
convert orig.png -resize 1440x resize@2x.png
```

## Optimise Images

```bash
find content static -name '*.png' | parallel --no-notice --tag zopflipng -y "{}" "{}"
find content static -name '*.gif' | parallel --no-notice --tag gifsicle -O -o "{}" "{}"
```

## Deployment

Deployment is handled automatically by **GitHub Actions** whenever changes are pushed to the `main` branch (as well as on a weekly schedule for dependency-only merges).

The workflow:

1. Runs `.github/workflows/test.yml` (Prettier, ESLint, TypeScript typecheck, Hugo build, `goredirects`, and Playwright tests).
2. Builds and minifies the site using the Hugo version in `.hugo-version` and external Go repositories listed in `external/repos.txt`.
3. Uploads the Pages artifact and deploys to GitHub Pages.

You can monitor runs in the **Actions** tab of the GitHub repository.

## Checks

```bash
linkchecker http://localhost:1313/ > log.internal
linkchecker --check-extern http://localhost:1313/ > log.external
```

## Font Awesome

Font Awesome contains some awesome icons, but is large. I used icomoon to make an SVG sprite of the icons I need.
Info: https://usolved.net/blog/post/switch-from-icon-fonts-to-svg-icons

## TODO

- [ ] Use **Hugo Image Processing** to automate WebP conversion and responsive resizing (`srcset`).
- [x] Migrate CSS/JS minification and fingerprinting to **Hugo Pipes**.
- [x] Use Hugo's native HTML minifier (`--minify`).
- [x] Add Playwright build validation tests to CI.
- [ ] Consolidate parallel image optimization scripts into a GitHub Action or Hugo build hook.
- [ ] Report bug in Hugo with tags with dots in the name (e.g. `last.fm`).
- [ ] Add an "edit me" link.
- [ ] Use PageSpeed Insights to improve load performance.
