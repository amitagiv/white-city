#!/usr/bin/env python3
"""Kept for old habits and scripts: the build is now `node build.mjs` (see CLAUDE.md).
The 94 string-patch builders it used to run are in src/legacy/builders/ (history only, not built)."""
import os, subprocess, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
sys.exit(subprocess.call(['node', os.path.join(ROOT, 'build.mjs')] + sys.argv[1:]))
