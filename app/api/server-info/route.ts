import { NextResponse } from "next/server";
import os from "os";

export async function GET() {
  const port = process.env.PORT ?? "3000";
  const ips: string[] = [];

  for (const iface of Object.values(os.networkInterfaces())) {
    if (!iface) continue;
    for (const cfg of iface) {
      if (cfg.family === "IPv4" && !cfg.internal) {
        ips.push(cfg.address);
      }
    }
  }

  return NextResponse.json({
    port: Number(port),
    ips: [...new Set(ips)],
    localUrl: `http://localhost:${port}`,
  });
}
