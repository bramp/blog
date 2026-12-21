.PHONY: all install build format format-check analyze test test-ci fix upgrade check-upgrade clean watch server chromacss goredirects check-live-urls help

HUGO := ./hugo.sh
GOREDIRECTS := $(shell command -v goredirects 2>/dev/null)
EXTERNAL_REPOS_DIR := external
REPOS_FILE := $(EXTERNAL_REPOS_DIR)/repos.txt

# All input files
FILES := $(shell find content themes -type f)

all: format-check analyze test

install:
	npm ci

build: public goredirects

format:
	npm run format

format-check:
	npm run format:check

analyze:
	npm run lint
	npm run typecheck

test: build
	npm test

test-ci: format-check analyze test

fix:
	npx eslint --fix .
	npx prettier --write .

upgrade:
	npm update

check-upgrade:
	npm outdated || true

check-live-urls:
	./test_urls.sh

help:
	@echo "Builds bramp.net's blog"
	@echo ""
	@echo "Usage: make <command>"
	@echo "  all            Runs format-check, analyze, build, and test"
	@echo "  install        Installs locked npm dependencies (npm ci)"
	@echo "  build          Builds the minified site with Hugo and generates goredirects"
	@echo "  format         Formats files with Prettier"
	@echo "  format-check   Checks formatting with Prettier without modifying files"
	@echo "  analyze        Runs ESLint and TypeScript typechecking"
	@echo "  test           Builds the site and runs Playwright tests"
	@echo "  test-ci        Runs the full non-interactive CI verification suite"
	@echo "  fix            Auto-fixes ESLint and Prettier issues"
	@echo "  upgrade        Updates npm dependencies"
	@echo "  check-upgrade  Lists outdated npm dependencies"
	@echo "  check-live-urls Checks live CDN redirects via ./test_urls.sh"
	@echo "  clean          Cleans all build files"
	@echo "  server         Runs a webserver on port 1313 to test the built site"
	@echo "  watch          Runs Hugo in watch mode, waiting for changes"
	@echo ""
	@echo "New article:"
	@echo "  ./hugo.sh new post/$(shell date +%Y-%m-%d)-the-title.md"
	@echo "  $$EDITOR content/post/$(shell date +%Y-%m-%d)-the-title.md"
	@echo "  make watch"

clean:
	-rm -rf public
	-rm -f themes/bramp/assets/css/chroma-monokai.css themes/bramp/assets/css/chroma-friendly.css
	-rm -rf $(TMPDIR)/hugo_cache
	@# Remove all directories in EXTERNAL_REPOS_DIR, but keep the dir itself and repos.txt
	-find $(EXTERNAL_REPOS_DIR) -mindepth 1 -maxdepth 1 -type d -exec rm -rf {} +

server: build
	cd public && python3 -m http.server 1313

watch: chromacss
	$(HUGO) server -w -D -F -v --bind="0.0.0.0"

# Below are file based targets
public: $(FILES) config.yaml chromacss
	$(HUGO) --minify
	touch $@

goredirects: public $(EXTERNAL_REPOS_DIR)
ifndef GOREDIRECTS
	@echo "goredirects is not available. Install with: go install bramp.net/goredirects@latest"
	@echo "Skipping goredirects"
else
	@# For each repo in repos.txt, clone it if it doesn't exist
	@if [ -f $(REPOS_FILE) ]; then \
		while read -r url dir; do \
			case "$$url" in \#*) continue ;; esac; \
			if [ -z "$$url" ]; then continue; fi; \
			if [ -z "$$dir" ]; then dir=$$(basename "$$url" .git); fi; \
			if [ ! -d "$(EXTERNAL_REPOS_DIR)/$$dir" ]; then \
				git clone --depth 1 --no-tags --single-branch "$$url" "$(EXTERNAL_REPOS_DIR)/$$dir"; \
			fi; \
		done < $(REPOS_FILE); \
	fi
	$(GOREDIRECTS) bramp.net $(EXTERNAL_REPOS_DIR) public
endif

$(EXTERNAL_REPOS_DIR):
	mkdir -p $@

chromacss: themes/bramp/assets/css/chroma-monokai.css themes/bramp/assets/css/chroma-friendly.css

themes/bramp/assets/css/chroma-monokai.css:
	$(HUGO) gen chromastyles --style=monokai > $@

themes/bramp/assets/css/chroma-friendly.css:
	$(HUGO) gen chromastyles --style=friendly > $@
