import solid from "@solidjs/vite-plugin";
import { tanstackStart } from "@tanstack/solid-start/plugin/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [tanstackStart(), solid({ ssr: true })],
	server: { host: "127.0.0.1", port: 5193, strictPort: true },
});
