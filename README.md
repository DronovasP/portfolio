# Personal Portfolio

My personal portfolio page: a real Alpine Linux VM booting in your browser on [v86](https://github.com/copy/v86), shown through [xterm.js](https://xtermjs.org) and built with [Astro](https://astro.build).

**Live at [dronovas.lt](https://dronovas.lt)**

## How it works

- `vm/Dockerfile` defines the guest (Alpine i386, user `povilas.dronovas`, host `arch`). `vm/rootfs/` is copied over it: the man page, home directory files, `welcome` and `reveal-email`.
- `pnpm vm:build` builds the image with Docker, converts it into a v86 9p file tree, boots it headlessly in Node and saves a compressed snapshot. All of it goes to `public/vm/` (gitignored).
- The page restores that snapshot, so visitors land straight at a shell. A second serial port (`ttyS1`) carries terminal size and clock sync to the `hostctl` daemon in the guest.
- The deploy workflow rebuilds the VM only when `vm/` or the lockfile changes.

## Local development

Needs Docker with buildx, Node 22.15+ and Python 3.14 (or `zstandard` for older Pythons).

```sh
pnpm install
PYTHON="uv run --no-project --python 3.14 python" pnpm vm:build
pnpm dev
```
