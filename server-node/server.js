const express = require('express');
const cors = require('cors');
const { execFile } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Path to C compiled backend
const backendPath = path.resolve(__dirname, '../backend-c/cart_backend.exe');

// Helper to execute C binary
function runCBackend(args = []) {
    return new Promise((resolve, reject) => {
        // Double check executable exists
        if (!fs.existsSync(backendPath)) {
            return reject(new Error(`C executable not found at ${backendPath}. Please compile it first.`));
        }

        // Execute binary with arguments, set Cwd to backend-c to ensure state.txt is created there
        execFile(backendPath, args, { cwd: path.dirname(backendPath) }, (error, stdout, stderr) => {
            if (error) {
                console.error(`Error running backend: ${error.message}`);
                console.error(`stderr: ${stderr}`);
                return reject(error);
            }
            try {
                const parsed = JSON.parse(stdout);
                resolve(parsed);
            } catch (parseErr) {
                console.error('Failed to parse C output as JSON:', stdout);
                reject(parseErr);
            }
        });
    });
}

// 1. Get Current State (Catalog & Cart)
app.get('/api/state', async (req, res) => {
    try {
        const state = await runCBackend([]);
        res.json(state);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Add to Cart
app.post('/api/cart/add', async (req, res) => {
    const { productId, quantity } = req.body;
    try {
        const state = await runCBackend(['--add', productId, String(quantity || 1)]);
        res.json(state);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. Remove from Cart
app.post('/api/cart/remove', async (req, res) => {
    const { productId } = req.body;
    try {
        const state = await runCBackend(['--remove', productId]);
        res.json(state);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Update Cart Item Quantity
app.post('/api/cart/update', async (req, res) => {
    const { productId, quantity } = req.body;
    try {
        const state = await runCBackend(['--update', productId, String(quantity)]);
        res.json(state);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. Clear Cart
app.post('/api/cart/clear', async (req, res) => {
    try {
        const state = await runCBackend(['--clear']);
        res.json(state);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. Undo Cart Action
app.post('/api/cart/undo', async (req, res) => {
    try {
        const state = await runCBackend(['--undo']);
        res.json(state);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 7. Redo Cart Action
app.post('/api/cart/redo', async (req, res) => {
    try {
        const state = await runCBackend(['--redo']);
        res.json(state);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 8. Apply Coupon
app.post('/api/cart/coupon', async (req, res) => {
    const { code } = req.body;
    try {
        const state = await runCBackend(['--coupon', code]);
        res.json(state);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 9. Search Catalog using C Trie prefix matching
app.get('/api/catalog/search', async (req, res) => {
    const { q } = req.query;
    try {
        if (!q || q.trim() === '') {
            // If empty query, return default state (includes full catalog)
            const state = await runCBackend([]);
            res.json(state);
        } else {
            const state = await runCBackend(['--search', q.trim()]);
            res.json(state);
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 10. Sort Catalog using C Quick Sort
app.get('/api/catalog/sort', async (req, res) => {
    const { by } = req.query; // "price_asc", "price_desc", "name_asc", "name_desc"
    try {
        const state = await runCBackend(['--sort', by]);
        res.json(state);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Node.js API bridge listening at http://localhost:${PORT}`);
    console.log(`Linked to C executable at: ${backendPath}`);
});
