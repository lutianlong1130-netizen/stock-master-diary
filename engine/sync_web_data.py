#!/usr/bin/env python3
"""
Syncs all daily brief JSON files, curriculum.json, and market_regime_tracker.json
into web/src/data/generated/bundle.json for the React Institutional Briefing PWA.
Zero third-party Python dependencies.
"""

import json
import sys
from pathlib import Path


def main():
    base_dir = Path(__file__).resolve().parent.parent
    data_dir = base_dir / "data"
    engine_dir = base_dir / "engine"
    out_dir = base_dir / "web" / "src" / "data" / "generated"
    out_dir.mkdir(parents=True, exist_ok=True)

    brief_files = sorted(data_dir.glob("*-brief.json"), reverse=True)
    briefs = []
    for bf in brief_files:
        try:
            content = json.loads(bf.read_text(encoding="utf-8"))
            briefs.append(content)
        except Exception as exc:
            print(f"[warn] Failed to parse {bf.name}: {exc}", file=sys.stderr)

    curriculum_path = engine_dir / "curriculum.json"
    tracker_path = engine_dir / "market_regime_tracker.json"
    quant_snapshot_path = data_dir / "quant" / "quant_snapshot.json"
    quant_prices_path = data_dir / "quant" / "prices_daily.json"

    curriculum = json.loads(curriculum_path.read_text(encoding="utf-8")) if curriculum_path.exists() else {}
    tracker = json.loads(tracker_path.read_text(encoding="utf-8")) if tracker_path.exists() else {}
    quant = json.loads(quant_snapshot_path.read_text(encoding="utf-8")) if quant_snapshot_path.exists() else None
    quant_prices = json.loads(quant_prices_path.read_text(encoding="utf-8")) if quant_prices_path.exists() else None

    bundle = {
        "generated_at": briefs[0].get("meta", {}).get("local_date", "") if briefs else "",
        "briefs": briefs,
        "curriculum": curriculum,
        "tracker": tracker,
        "quant": quant,
        "quant_prices": quant_prices,
    }

    out_path = out_dir / "bundle.json"
    out_path.write_text(json.dumps(bundle, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(
        json.dumps(
            {
                "status": "ok",
                "brief_count": len(briefs),
                "dates": [b.get("meta", {}).get("local_date") for b in briefs],
                "output": str(out_path),
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
