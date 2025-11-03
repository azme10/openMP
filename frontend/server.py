#!/usr/bin/env python3
"""
Simple HTTP server for OpenMP Labs Frontend
Serves the static frontend and provides API endpoints to run labs
"""

import http.server
import socketserver
import subprocess
import json
import os
import threading
from urllib.parse import urlparse, parse_qs
from pathlib import Path

PORT = 8000
LAB_DIR = Path(__file__).parent.parent.resolve()
FRONTEND_DIR = Path(__file__).parent.resolve()

class LabHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(FRONTEND_DIR), **kwargs)
    
    def do_GET(self):
        """Handle GET requests"""
        parsed_path = urlparse(self.path)
        
        # Handle source code requests
        if parsed_path.path.startswith('/source/'):
            self.serve_source_code(parsed_path.path)
            return
        
        # Handle report/documentation requests
        if parsed_path.path.startswith('/reports/'):
            self.serve_report(parsed_path.path)
            return
        
        if self.path == '/':
            self.path = '/index.html'
        return super().do_GET()
    
    def do_POST(self):
        """Handle POST requests for running labs"""
        parsed_path = urlparse(self.path)
        
        if parsed_path.path.startswith('/api/run-lab/'):
            lab_number = parsed_path.path.split('/')[-1]
            self.run_lab(lab_number)
        else:
            self.send_error(404, "Not Found")
    
    def serve_source_code(self, path):
        """Serve source code files"""
        try:
            # Extract filename from path like /source/lab1_helloworld.c
            filename = path.replace('/source/', '')
            
            # Security check - only allow .c files
            if not filename.endswith('.c'):
                self.send_error(403, "Access denied - only .c files allowed")
                return
            
            # Build full path to source file
            source_path = LAB_DIR / filename
            
            if not source_path.exists():
                self.send_error(404, f"Source file not found: {filename}")
                return
            
            # Read and send the file
            with open(source_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(content.encode('utf-8'))
            
        except Exception as e:
            self.send_error(500, f"Error reading source file: {str(e)}")
    
    def serve_report(self, path):
        """Serve documentation/report files"""
        try:
            # Extract filename from path like /reports/FINAL_REPORT.md
            filename = path.replace('/reports/', '')
            
            # Security check - only allow .md files
            if not filename.endswith('.md'):
                self.send_error(403, "Access denied - only .md files allowed")
                return
            
            # Build full path to report file
            report_path = LAB_DIR / filename
            
            if not report_path.exists():
                self.send_error(404, f"Report file not found: {filename}")
                return
            
            # Read and send the file
            with open(report_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            self.send_response(200)
            self.send_header('Content-Type', 'text/markdown; charset=utf-8')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(content.encode('utf-8'))
            
        except Exception as e:
            self.send_error(500, f"Error reading report file: {str(e)}")
    
    def run_lab(self, lab_number):
        """Execute lab and stream output"""
        lab_executables = {
            '1': 'lab1_helloworld',
            '2': 'lab2_reduction',
            '3': 'lab3_primes'
        }
        
        if lab_number not in lab_executables:
            self.send_error(400, "Invalid lab number")
            return
        
        executable = LAB_DIR / lab_executables[lab_number]
        
        if not executable.exists():
            self.send_error(404, f"Lab executable not found: {executable}")
            return
        
        try:
            # Send headers
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.send_header('Transfer-Encoding', 'chunked')
            self.end_headers()
            
            # Run the lab and stream output
            process = subprocess.Popen(
                [str(executable)],
                cwd=str(LAB_DIR),
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                universal_newlines=True,
                bufsize=1
            )
            
            # Stream output line by line
            for line in process.stdout:
                chunk = line.encode('utf-8')
                self.wfile.write(f'{len(chunk):X}\r\n'.encode('utf-8'))
                self.wfile.write(chunk)
                self.wfile.write(b'\r\n')
                self.wfile.flush()
            
            # Send final chunk
            self.wfile.write(b'0\r\n\r\n')
            
            process.wait()
            
        except Exception as e:
            error_msg = f"Error running lab: {str(e)}\n"
            chunk = error_msg.encode('utf-8')
            self.wfile.write(f'{len(chunk):X}\r\n'.encode('utf-8'))
            self.wfile.write(chunk)
            self.wfile.write(b'\r\n0\r\n\r\n')
    
    def log_message(self, format, *args):
        """Custom log message"""
        print(f"[{self.log_date_time_string()}] {format % args}")

def main():
    """Start the server"""
    # Check if labs are compiled
    required_files = ['lab1_helloworld', 'lab2_reduction', 'lab3_primes']
    missing_files = [f for f in required_files if not (LAB_DIR / f).exists()]
    
    if missing_files:
        print("⚠️  Warning: Some lab executables are missing:")
        for f in missing_files:
            print(f"   - {f}")
        print("\nPlease compile the labs first:")
        print("   cd .. && make all")
        print("\nThe frontend will still work with pre-recorded results.\n")
    
    Handler = LabHandler
    
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print("╔════════════════════════════════════════════════════════════════╗")
        print("║         OpenMP Laboratory - Web Interface Server              ║")
        print("╚════════════════════════════════════════════════════════════════╝")
        print(f"\n✨ Server running at: http://localhost:{PORT}")
        print(f"📁 Lab directory: {LAB_DIR}")
        print(f"🌐 Frontend directory: {FRONTEND_DIR}")
        print("\n🚀 Open your browser and navigate to:")
        print(f"   → http://localhost:{PORT}")
        print("\n⚡ Features:")
        print("   • Interactive lab execution")
        print("   • Real-time performance charts")
        print("   • Beautiful modern UI")
        print("   • Complete documentation")
        print("\n💡 Press Ctrl+C to stop the server\n")
        print("─" * 64)
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\n👋 Server stopped. Goodbye!")
            httpd.shutdown()

if __name__ == "__main__":
    main()
