
const express = require("express");
const cors = require("cors");
const { saveDatabase } = require("./database");
const { createAuthRouter, authenticateToken } = require("./auth");

// Calculate automated production priority
function calculatePriority(quantity, dueDate, status) {
    if (status === "Completed") {
        return "Low";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(`${dueDate}T00:00:00`);

    const daysRemaining = Math.ceil(
        (due - today) / (1000 * 60 * 60 * 24)
    );

    if (daysRemaining <= 2 || quantity >= 100) {
        return "High";
    }

    if (daysRemaining <= 7 || quantity >= 50) {
        return "Medium";
    }

    return "Low";
}

// Validate date in YYYY-MM-DD format
function isValidDate(dueDate) {
    return (
        typeof dueDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(dueDate) &&
        !Number.isNaN(Date.parse(`${dueDate}T00:00:00Z`)) &&
        new Date(`${dueDate}T00:00:00Z`)
            .toISOString()
            .startsWith(dueDate)
    );
}

function createApp(db, options = {}) {
    const app = express();

    const persistDatabase = options.persist === false
        ? () => { }
        : () => saveDatabase(db);

    const requireAuth = options.authEnabled === false
        ? (req, res, next) => next()
        : authenticateToken;

    // Global middleware
    app.use(cors());
    app.use(express.json());

    // Authentication routes
    app.use("/api/auth", createAuthRouter(db));

    // GET all production orders
    app.get("/api/orders", requireAuth, (req, res) => {
        try {
            const result = db.exec(
                "SELECT * FROM orders ORDER BY id ASC"
            );

            const orders = result.length
                ? result[0].values.map(row => ({
                    id: row[0],
                    productName: row[1],
                    quantity: row[2],
                    status: row[3],
                    dueDate: row[4],
                    priority: calculatePriority(
                        row[2],
                        row[4],
                        row[3]
                    )
                }))
                : [];

            return res.status(200).json(orders);

        } catch (error) {
            console.error("GET orders error:", error);

            return res.status(500).json({
                message: "Failed to fetch orders"
            });
        }
    });

    // POST create a production order
    app.post("/api/orders", requireAuth, (req, res) => {
        try {
            const body = req.body || {};

            const {
                productName,
                quantity,
                dueDate
            } = body;

            if (
                typeof productName !== "string" ||
                !productName.trim() ||
                !Number.isInteger(quantity) ||
                quantity <= 0 ||
                !isValidDate(dueDate)
            ) {
                return res.status(400).json({
                    message: "Please provide a valid product name, positive whole-number quantity and due date in YYYY-MM-DD format"
                });
            }

            // Insert order using parameterized SQL
            db.run(
                `INSERT INTO orders
                (productName, quantity, status, dueDate)
                VALUES (?, ?, ?, ?)`,
                [
                    productName.trim(),
                    quantity,
                    "Pending",
                    dueDate
                ]
            );

            persistDatabase();

            // Retrieve newly created order
            const result = db.exec(
                "SELECT * FROM orders WHERE id = last_insert_rowid()"
            );

            if (!result.length || !result[0].values.length) {
                throw new Error("Created order could not be retrieved");
            }

            const row = result[0].values[0];

            return res.status(201).json({
                id: row[0],
                productName: row[1],
                quantity: row[2],
                status: row[3],
                dueDate: row[4],
                priority: calculatePriority(
                    row[2],
                    row[4],
                    row[3]
                )
            });

        } catch (error) {
            console.error("POST order error:", error);

            return res.status(500).json({
                message: "Failed to create order"
            });
        }
    });

    // PATCH update production order status
    app.patch("/api/orders/:id", requireAuth, (req, res) => {
        try {
            const id = Number(req.params.id);
            const body = req.body || {};
            const { status } = body;

            const validStatuses = [
                "Pending",
                "In Progress",
                "Completed"
            ];

            // Validate order ID
            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    message: "Invalid order ID"
                });
            }

            // Validate status
            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    message: "Invalid status. Allowed values: Pending, In Progress, Completed"
                });
            }

            // Check whether order exists
            const existing = db.exec(
                "SELECT id FROM orders WHERE id = ?",
                [id]
            );

            if (!existing.length || !existing[0].values.length) {
                return res.status(404).json({
                    message: "Order not found"
                });
            }

            // Update order status
            db.run(
                "UPDATE orders SET status = ? WHERE id = ?",
                [status, id]
            );

            persistDatabase();

            return res.status(200).json({
                message: "Order status updated successfully"
            });

        } catch (error) {
            console.error("PATCH order error:", error);

            return res.status(500).json({
                message: "Failed to update order"
            });
        }
    });

    // Handle unknown API routes
    app.use((req, res) => {
        return res.status(404).json({
            message: "API endpoint not found"
        });
    });

    // Handle malformed JSON and other middleware errors
    app.use((error, req, res, next) => {
        if (res.headersSent) {
            return next(error);
        }

        if (error.type === "entity.parse.failed") {
            return res.status(400).json({
                message: "Invalid JSON request body"
            });
        }

        console.error("Unhandled application error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    });

    return app;
}

module.exports = createApp;
