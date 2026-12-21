#!/usr/bin/env python3
"""Reproduce https://aaronalphax.com/data/ from your own host. No key, nothing charged.
Fresh connection per sample (DNS+TLS inside the number), all samples printed."""
import statistics, subprocess, sys, time
ENDPOINTS = ["https://api.aaronalphax.com/", "https://api.aaronalphax.com/v1/models"]
n = int(sys.argv[1]) if len(sys.argv) > 1 else 20
for url in ENDPOINTS:
    rows = []
    for _ in range(n):
        r = subprocess.run(["curl","-sS","-o","/dev/null","-m","15","-w",
                            "%{http_code} %{time_total} %{time_starttransfer}",url],
                           capture_output=True, text=True)
        c,t,tt = r.stdout.split(); rows.append((int(c), round(float(t)*1000), round(float(tt)*1000)))
        time.sleep(0.3)
    t = sorted(x[1] for x in rows)
    print(f"{url}\n  n={n} ok={sum(x[0]==200 for x in rows)} median={statistics.median(t)}ms "
          f"p95={t[max(0,int(n*.95)-1)]}ms min={t[0]} max={t[-1]}")
    print("  samples_ms =", [x[1] for x in rows])
