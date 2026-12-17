# Applies the `www` add-on to a project just created from `node-pnpm`, before `rm -r profiles`. Run from the
# project's root with `sh profiles/addons/www.sh`; profiles/README.md, "Add-ons", says what each step does.
set -eu

cp -R profiles/addons/www/. .

# The site's dependencies, in the catalog in name order, and the two install scripts it needs.
sed -i.bak \
  -e '/^catalog:$/a\
  "@codenhub/i18n": ^0.7.0\
  "@codenhub/icons": ^0.8.0\
  "@codenhub/styles": ^0.16.1' \
  -e '/^  "@vitest\/coverage-v8": /a\
  astro: ^7.5.2\
  frisket: ^0.5.2\
  sharp: ^0.35.6' \
  -e '/^  vitest: /a\
  wrangler: ^4.175.0' \
  -e 's/^allowBuilds: {}$/allowBuilds:\
  # Vite bundles with esbuild, whose install script checks that its platform binary is present.\
  esbuild: true\
  # wrangler runs the Worker locally in workerd, whose install script fetches the runtime binary.\
  workerd: true/' \
  pnpm-workspace.yaml

# The app's type check, in the solution `pnpm typecheck` builds.
sed -i.bak 's|\[{ "path": "./tsconfig.root.json" }\]|[{ "path": "./tsconfig.root.json" }, { "path": "./apps/www" }]|' \
  tsconfig.json

# The add-on's documents, in the index; `pnpm format:fix` aligns the tables.
sed -i.bak \
  -e '/^| \[Stack\](guidelines\/stack.md) /a\
| [Website](guidelines/website.md) | The standards every public website follows: structure, delivery, security headers, SEO, accessibility, and performance. |' \
  -e '/^| \[Stack tests\](specs\/stack-tests.md) /a\
| [Website](specs/website.md) | The public website: its pages, languages, content, and delivery. |' \
  docs/README.md

rm pnpm-workspace.yaml.bak tsconfig.json.bak docs/README.md.bak apps/.gitkeep

# sed changes nothing when a line it looks for has moved, so each change is checked.
expect() {
  grep -qF -- "$2" "$1" || { echo "www.sh: $1 has no $2; add it by hand" >&2; exit 1; }
}
expect pnpm-workspace.yaml '"@codenhub/i18n":'
expect pnpm-workspace.yaml 'astro:'
expect pnpm-workspace.yaml 'wrangler:'
expect pnpm-workspace.yaml 'workerd: true'
expect tsconfig.json '"./apps/www"'
expect docs/README.md '(guidelines/website.md)'
expect docs/README.md '(specs/website.md)'
