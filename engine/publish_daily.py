#!/usr/bin/env python3
"""
One-click daily publishing helper:
1. Syncs all data/*-brief.json + curriculum.json + market_regime_tracker.json -> web bundle.
2. Optionally renders A4 PDF if --with-pdf <brief_json> is given.
3. Builds web/dist to verify zero TypeScript/Vite errors.
4. Optionally commits and pushes to GitHub main (--push) to trigger GitHub Pages auto-deploy.
"""

import argparse
import os
import subprocess
import sys
from pathlib import Path


def run(cmd, cwd):
    print(f"[run] {' '.join(cmd)}")
    res = subprocess.run(cmd, cwd=cwd)
    if res.returncode != 0:
        sys.exit(res.returncode)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--with-pdf", help="Optional brief JSON path to also render PDF")
    parser.add_argument("--skip-build", action="store_true", help="Skip Vite production build")
    parser.add_argument("--push", action="store_true", help="Git commit & push to trigger GitHub Pages")
    args = parser.parse_args()

    base_dir = Path(__file__).resolve().parent.parent
    engine_dir = base_dir / "engine"
    web_dir = base_dir / "web"

    run([sys.executable, str(engine_dir / "sync_web_data.py")], cwd=base_dir)

    if args.with_pdf:
        run([sys.executable, str(engine_dir / "render_brief.py"), args.with_pdf], cwd=base_dir)

    if not args.skip_build:
        npm_bin = "npm.cmd" if os.name == "nt" else "npm"
        run([npm_bin, "run", "build"], cwd=web_dir)

    if args.push:
        run(["git", "add", "data", "engine", "web/src/data/generated"], cwd=base_dir)
        status = subprocess.run(
            ["git", "status", "--porcelain"], cwd=base_dir, capture_output=True, text=True
        )
        if status.stdout.strip():
            run(["git", "commit", "-m", "chore: publish daily US stock brief"], cwd=base_dir)
            run(["git", "push", "origin", "main"], cwd=base_dir)
        else:
            print("[info] No changes to commit.")


if __name__ == "__main__":
    main()
