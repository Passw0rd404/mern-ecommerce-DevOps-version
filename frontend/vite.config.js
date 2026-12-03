import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
	plugins: [react()],
	server: {
		allowedHosts: [".trycloudflare.com"],
		proxy: {
			"/api": {
				target: process.env.VITE_PROXY_TARGET || "http://localhost:5000",
			},
			// local stand-in for the CloudFront /products/* -> S3 behavior
			"/products": {
				target: process.env.VITE_S3_PROXY_TARGET || "http://localhost:9000",
				changeOrigin: true,
				rewrite: (p) => `/${process.env.VITE_S3_BUCKET || "local-dev-bucket"}${p}`,
			},
		},
	},
});
