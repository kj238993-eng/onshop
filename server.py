import http.server
import socketserver
import urllib.parse
import subprocess
import json
import os

PORT = 8000
BACKEND_EXE = os.path.join(os.path.dirname(__file__), "backend-c", "cart_backend.exe")

class CartBridgeHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Add CORS headers to all responses
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        # Respond to pre-flight requests
        self.send_response(204)
        self.end_headers()

    def run_c_backend(self, args):
        cwd = os.path.dirname(BACKEND_EXE)
        try:
            # Run the compiled C executable
            result = subprocess.run(
                [BACKEND_EXE] + args,
                cwd=cwd,
                capture_output=True,
                text=True,
                check=True
            )
            return result.stdout
        except subprocess.CalledProcessError as e:
            print(f"C Backend Error: {e.stderr}")
            # Return error JSON
            return json.dumps({
                "error": True,
                "message": e.stderr if e.stderr else "C backend execution failed."
            })
        except Exception as e:
            print(f"Server Error: {e}")
            return json.dumps({
                "error": True,
                "message": str(e)
            })

    def handle_api(self):
        parsed_url = urllib.parse.urlparse(self.path)
        path = parsed_url.path
        query = urllib.parse.parse_qs(parsed_url.query)
        
        args = []
        
        # Parse POST request body if applicable
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = {}
        if content_length > 0:
            try:
                body = self.rfile.read(content_length)
                post_data = json.loads(body.decode('utf-8'))
            except Exception as e:
                print(f"Failed to parse JSON body: {e}")

        # Route to correct C backend flags
        if path == "/api/state":
            args = []
        elif path == "/api/cart/add":
            prod_id = post_data.get("productId", "")
            qty = post_data.get("quantity", 1)
            args = ["--add", str(prod_id), str(qty)]
        elif path == "/api/cart/remove":
            prod_id = post_data.get("productId", "")
            args = ["--remove", str(prod_id)]
        elif path == "/api/cart/update":
            prod_id = post_data.get("productId", "")
            qty = post_data.get("quantity", 1)
            args = ["--update", str(prod_id), str(qty)]
        elif path == "/api/cart/clear":
            args = ["--clear"]
        elif path == "/api/cart/undo":
            args = ["--undo"]
        elif path == "/api/cart/redo":
            args = ["--redo"]
        elif path == "/api/cart/coupon":
            code = post_data.get("code", "")
            args = ["--coupon", str(code)]
        elif path == "/api/catalog/search":
            q = query.get("q", [""])[0]
            if q.strip():
                args = ["--search", q.strip()]
            else:
                args = []
        elif path == "/api/catalog/sort":
            by = query.get("by", ["name_asc"])[0]
            args = ["--sort", str(by)]
        else:
            self.send_response(404)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps({"error": True, "message": "Endpoint not found"}).encode('utf-8'))
            return

        # Execute C backend
        output_json = self.run_c_backend(args)
        
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(output_json.encode('utf-8'))

    def do_GET(self):
        if self.path.startswith("/api/"):
            self.handle_api()
        else:
            # Serve static files normally
            super().do_GET()

    def do_POST(self):
        if self.path.startswith("/api/"):
            self.handle_api()
        else:
            self.send_response(404)
            self.end_headers()

if __name__ == "__main__":
    # Ensure backend-c/cart_backend.exe exists
    if not os.path.exists(BACKEND_EXE):
        print(f"WARNING: C backend binary not found at '{BACKEND_EXE}'!")
        print("Please compile the C code first using:")
        print("gcc -o backend-c/cart_backend.exe backend-c/main.c backend-c/hashmap.c backend-c/trie.c backend-c/list.c backend-c/stack.c backend-c/sort.c")
        print("Continuing server startup...\n")
        
    handler = CartBridgeHandler
    # Enable reuse_address to avoid "Address already in use" errors during quick restarts
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), handler) as httpd:
        print(f"CartX Atelier python server running at http://localhost:{PORT}")
        print("Press Ctrl+C to stop.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")
