#!/usr/bin/env python3
"""
One-click daily publishing & self-evolution deploy helper for 股神成长日记:
1. Syncs all data/*-brief.json + curriculum.json + market_regime_tracker.json -> web bundle.
2. Optionally renders A4 PDF silently if --with-pdf <brief_json> is given.
3. Builds web/dist (tsc + vite build) to verify zero TypeScript/Vite errors before pushing.
4. Optionally commits and pushes to GitHub main (--push) non-interactively to trigger GitHub Pages auto-deploy.
"""

import argparse
import datetime
import os
import subprocess
import sys
from pathlib import Path


def run(cmd, cwd, extra_env=None):
    print(f"[run] {' '.join(cmd)}")
    env = os.environ.copy()
    if extra_env:
        env.update(extra_env)
    res = subprocess.run(cmd, cwd=cwd, env=env)
    if res.returncode != 0:
        sys.exit(res.returncode)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--with-pdf", help="Optional brief JSON path to also render silent PDF archive")
    parser.add_argument("--skip-quant", action="store_true", help="Skip refreshing Yahoo Finance quant data")
    parser.add_argument("--skip-build", action="store_true", help="Skip Vite production build")
    parser.add_argument("--push", action="store_true", help="Git commit & push to trigger GitHub Pages")
    parser.add_argument("--message", help="Custom git commit message")
    args = parser.parse_args()

    base_dir = Path(__file__).resolve().parent.parent
    engine_dir = base_dir / "engine"
    web_dir = base_dir / "web"

    if args.push:
        # Sync any remote GitHub Actions quant commits before bundling & building so push won't reject
        pull_env = os.environ.copy()
        pull_env.update({"GIT_TERMINAL_PROMPT": "0", "GCM_INTERACTIVE": "never"})
        pull_res = subprocess.run(
            ["git", "pull", "--rebase", "--autostash", "origin", "main"],
            cwd=base_dir,
            env=pull_env,
        )
        if pull_res.returncode != 0:
            print("[warn] git pull --rebase failed or offline; continuing with local state.")

    if not args.skip_quant:
        quant_res = subprocess.run([sys.executable, str(engine_dir / "quant_engine.py")], cwd=base_dir)
        if quant_res.returncode != 0:
            print("[warn] Online quant refresh failed; retrying with --offline cache...")
            run([sys.executable, str(engine_dir / "quant_engine.py"), "--offline"], cwd=base_dir)

    run([sys.executable, str(engine_dir / "sync_web_data.py")], cwd=base_dir)

    if args.with_pdf:
        run([sys.executable, str(engine_dir / "render_brief.py"), args.with_pdf], cwd=base_dir)

    if not args.skip_build:
        npm_bin = "npm.cmd" if os.name == "nt" else "npm"
        run([npm_bin, "run", "build"], cwd=web_dir)

    if args.push:
        stage_paths = ["data", "engine", ".github/workflows", "web/src", "web/public", "web/index.html", "README.md"]
        existing = [p for p in stage_paths if (base_dir / p).exists()]
        run(["git", "add", *existing], cwd=base_dir)
        status = subprocess.run(
            ["git", "status", "--porcelain"], cwd=base_dir, capture_output=True, text=True
        )
        if status.stdout.strip():
            today = datetime.date.today().isoformat()
            msg = args.message or f"feat(daily): publish {today} 股神成长日记 & interactive evolution"
            run(["git", "commit", "-m", msg], cwd=base_dir)
            run(
                ["git", "push", "origin", "main"],
                cwd=base_dir,
                extra_env={"GIT_TERMINAL_PROMPT": "0", "GCM_INTERACTIVE": "never"},
            )
        else:
            print("[info] No changes to commit.")


if __name__ == "__main__":
    main()
