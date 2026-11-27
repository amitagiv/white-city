#!/usr/bin/env python3
"""Serve www/ on http://localhost:8080 (open http://localhost:8080/index.html, add #test for test hooks)."""
import os, http.server, socketserver
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'www'))
socketserver.TCPServer.allow_reuse_address = True
with socketserver.ThreadingTCPServer(('', 8080), http.server.SimpleHTTPRequestHandler) as s:
    print('Serving www/ at http://localhost:8080/index.html'); s.serve_forever()
