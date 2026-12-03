# Personal Portfolio

My personal portfolio page: a real Linux kernel compiled to WebAssembly ([unkernel](https://github.com/pithings/unkernel)) booting Alpine Linux in your browser, shown through [xterm.js](https://xtermjs.org) and built with [Astro](https://astro.build).

**Live at [dronovas.lt](https://dronovas.lt)**

## How it works

- The kernel comes from the `unkernel` npm package. `pnpm distro` downloads the matching Alpine image (`alpine.erofs`) from unkernel's GitHub release, checks it against the release's `distros.json`, and puts it in `public/distro/` (gitignored). `dev` and `build` run it first.
- On boot the page creates the `povilas.dronovas` user, sets the hostname to `arch`, writes `~/skills.txt` and `~/contact.txt`, and opens a login shell on its own pty.
- `man povilas.dronovas` and `reveal-email` are host commands: the page answers them in JavaScript, so the man page wraps to the terminal width and the email address never exists inside the guest.
- No network and no persistent disk: every load is a fresh machine.

## Local development

```sh
pnpm install
pnpm dev
```
