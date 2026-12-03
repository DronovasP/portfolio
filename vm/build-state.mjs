import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';
import { V86 } from 'v86';

const out = path.resolve(process.argv[2]);
const wasmPath = createRequire(import.meta.url).resolve('v86/build/v86.wasm');
const PROMPT = 'povilas.dronovas@arch:~$';
const BOOT_TIMEOUT_MS = 10 * 60 * 1000;

const emulator = new V86({
	wasm_path: wasmPath,
	bios: { url: path.join(out, 'seabios.bin') },
	vga_bios: { url: path.join(out, 'vgabios.bin') },
	memory_size: 128 * 1024 * 1024,
	vga_memory_size: 2 * 1024 * 1024,
	uart1: true,
	autostart: true,
	disable_keyboard: true,
	disable_mouse: true,
	disable_speaker: true,
	bzimage_initrd_from_filesystem: true,
	cmdline:
		'rw root=host9p rootfstype=9p rootflags=trans=virtio,cache=loose modules=virtio_pci tsc=reliable init_on_free=on quiet',
	filesystem: {
		baseurl: path.join(out, 'rootfs'),
		basefs: path.join(out, 'fs.json'),
	},
});

const timeout = setTimeout(() => {
	console.error(`no shell prompt after ${BOOT_TIMEOUT_MS / 1000}s`);
	process.exit(1);
}, BOOT_TIMEOUT_MS);

let serial = '';
let booted = false;

emulator.add_listener('serial0-output-byte', (byte) => {
	if (booted) return;
	serial += String.fromCharCode(byte);
	if (!serial.includes(PROMPT)) return;
	booted = true;
	clearTimeout(timeout);
	console.log('shell is up, saving state');
	emulator.serial_send_bytes(1, new TextEncoder().encode('prep\n'));
	setTimeout(async () => {
		const state = new Uint8Array(await emulator.save_state());
		const compressed = await promisify(zlib.zstdCompress)(state, {
			params: { [zlib.constants.ZSTD_c_compressionLevel]: 19 },
		});
		await fs.writeFile(path.join(out, 'state.bin.zst'), compressed);
		console.log(`state: ${state.length} bytes, ${compressed.length} compressed`);
		emulator.destroy();
		process.exit(0);
	}, 5000);
});
