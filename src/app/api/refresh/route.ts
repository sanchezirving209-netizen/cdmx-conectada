import { NextResponse } from 'next/server';
import { execSync } from 'child_process';
import path from 'path';

export const maxDuration = 300;

export async function GET(request: Request) {
  const auth = request.headers.get('authorization');
  const secret = process.env.CRON_SECRET;
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }
  try {
    const script = path.join(process.cwd(), 'scripts', 'refresh-data.mjs');
    const out = execSync(`node ${script}`, { encoding: 'utf8', timeout: 280000, cwd: process.cwd() });
    return NextResponse.json({ ok: true, output: out.trim().slice(-500) });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: String(e?.message || e).slice(0, 500) }, { status: 500 });
  }
}
