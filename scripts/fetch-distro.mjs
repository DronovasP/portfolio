import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const DISTRO = 'alpine';
const OUT_DIR = new URL('../public/distro/', import.meta.url);

const { version } = createRequire(import.meta.url)('unkernel/package.json');
const release = `https://github.com/pithings/unkernel/releases/download/v${version}`;

const fetchOk = async (url) => {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
	return res;
};

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

const index = await (await fetchOk(`${release}/distros.json`)).json();
const entry = index.distros.find((d) => d.name === DISTRO);
if (!entry) throw new Error(`${DISTRO} is not in ${release}/distros.json`);

const target = new URL(entry.file, OUT_DIR);
const existing = await readFile(target).catch(() => null);
if (existing && sha256(existing) === entry.sha256) {
	console.log(`${entry.file} ${entry.image} already present`);
	process.exit(0);
}

const bytes = new Uint8Array(await (await fetchOk(`${release}/${entry.file}`)).arrayBuffer());
if (bytes.length !== entry.size || sha256(bytes) !== entry.sha256) {
	throw new Error(`${entry.file} does not match ${release}/distros.json`);
}

await mkdir(OUT_DIR, { recursive: true });
await writeFile(target, bytes);
console.log(`${entry.file} ${entry.image} (${bytes.length} bytes) downloaded`);
