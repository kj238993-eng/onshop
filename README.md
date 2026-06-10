# ⚡ CartX Atelier: E-Commerce Cart System

A premium, modern e-commerce dashboard demonstrating **Core Data Structure Concepts** (DSA) through a practical, fully-interactive implementation. This project features a high-performance **C backend** compiled to native code, wrapped in a lightweight **Python API bridge server**, and controlled by a stunning **Glassmorphic frontend dashboard** featuring a real-time memory visualizer.

---

## 🌟 Key Features & DSA Implementations

This project implements five key data structures and algorithms, both in **native C** (for the server mode) and **clean JavaScript** (for static deployment / offline mode):

1. **Hash Map (with Chaining Collision Resolution)**:
   * **Purpose**: Used for the product catalog inventory.
   * **Details**: Computes hash values of product IDs modulo $17$ to map to buckets. Collision chains are managed using dynamic singly linked lists. Exposes $O(1)$ average-time catalog search and lookup.
2. **Trie (Prefix Search Tree)**:
   * **Purpose**: Powers the real-time catalog search bar.
   * **Details**: Indexes all characters of words in product names. As you type, the Trie traverses path edges to find matching product prefixes in $O(L)$ time, where $L$ is the length of the query string.
3. **Doubly Linked List**:
   * **Purpose**: Stores active cart items.
   * **Details**: Nodes contain cart items, pointers to the `prev` node, and `next` node. Allows quick additions, removals, and updates without array reshuffling.
4. **Stacks (Undo / Redo snapshot history)**:
   * **Purpose**: Tracks cart changes to enable history reversal.
   * **Details**: Implements two stacks (`undo` and `redo`). Each stack node captures a snapshot of the cart linked list, coupon code, and discount percentage, allowing users to revert changes step-by-step.
5. **Quick Sort Algorithm**:
   * **Purpose**: Sorts catalog items.
   * **Details**: A pivot-based quick sort implementation to sort products dynamically by price (ascending/descending) or name.

---

## 📂 Project Structure

```
dsa-project/
├── backend-c/               # Native C Data Structure implementations
│   ├── hashmap.c / .h       # Catalog Hash Map
│   ├── trie.c / .h           # Prefix Auto-Complete Tree
│   ├── list.c / .h           # Cart Doubly Linked List
│   ├── stack.c / .h          # Undo/Redo Stacks
│   ├── sort.c / .h           # Quick Sort catalog algorithm
│   ├── main.c               # CLI controller and DSL serialization
│   └── cart_backend.exe     # Compiled native C executable
├── index.html               # Main Glassmorphism Dashboard Layout
├── style.css                # Premium custom styling system
├── app.js                   # State manager & Visualizer Canvas renderer
├── server.py                # Zero-dependency Python server (API & Static)
└── README.md                # Project documentation
```

---

## 🚀 How to Run the Project

### 1. Compile the C Backend
Ensure you have `gcc` installed (e.g., MinGW on Windows). Compile the C files inside the `backend-c/` directory:
```bash
gcc -o backend-c/cart_backend.exe backend-c/main.c backend-c/hashmap.c backend-c/trie.c backend-c/list.c backend-c/stack.c backend-c/sort.c
```

### 2. Start the Server
Run the single-command Python server from the root of the project directory. This server acts as the API bridge to the C binary and serves the static HTML/CSS/JS frontend:
```bash
python server.py
```

### 3. Open in Browser
Open your browser and navigate to:
```
http://localhost:8000
```

> [!TIP]
> **No Node.js or compiler?** If you open `index.html` directly in the browser, the app will detect that the Python bridge is offline and automatically activate **Local JS Simulation Mode**. This mode runs the exact same Hash Map, Linked List, Trie, Stack, and QuickSort algorithms in JavaScript, making it perfect for static hosting on **GitHub Pages**!

---

## 🎟️ Active Coupon Codes

Try typing these coupon codes in the checkout panel:
* `DISCOUNT10` — 10% Off
* `DISCOUNT20` — 20% Off
* `WELCOME50` — 50% Off
