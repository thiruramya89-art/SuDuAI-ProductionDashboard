
const request = require("supertest");
const initSqlJs = require("sql.js");
const createApp = require("./app");

describe("Production Orders API", () => {
    let app;
    let db;

    beforeEach(async () => {
        const SQL = await initSqlJs();
        db = new SQL.Database();

        db.run(`
            CREATE TABLE orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                productName TEXT NOT NULL,
                quantity INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'Pending',
                dueDate TEXT NOT NULL
            )
        `);

        app = createApp(db, {
            persist: false,
            authEnabled: false
        });
    });

    afterEach(() => {
        db.close();
    });

    test("GET /api/orders should return an empty list", async () => {
        const response = await request(app).get("/api/orders");

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
    });

    test("POST /api/orders should create a new order", async () => {
        const response = await request(app)
            .post("/api/orders")
            .send({
                productName: "Laptop",
                quantity: 10,
                dueDate: "2026-12-15"
            });

        expect(response.status).toBe(201);
        expect(response.body.productName).toBe("Laptop");
        expect(response.body.quantity).toBe(10);
        expect(response.body.status).toBe("Pending");
    });

    test("POST /api/orders should reject an invalid quantity", async () => {
        const response = await request(app)
            .post("/api/orders")
            .send({
                productName: "Laptop",
                quantity: -5,
                dueDate: "2026-12-15"
            });

        expect(response.status).toBe(400);
    });

    test("PATCH /api/orders/:id should update order status", async () => {
        const createResponse = await request(app)
            .post("/api/orders")
            .send({
                productName: "Monitor",
                quantity: 5,
                dueDate: "2026-12-30"
            });

        const orderId = createResponse.body.id;

        const response = await request(app)
            .patch(`/api/orders/${orderId}`)
            .send({ status: "Completed" });

        expect(response.status).toBe(200);

        const orders = await request(app).get("/api/orders");

        expect(orders.body[0].status).toBe("Completed");
    });

    test("PATCH /api/orders/:id should reject an invalid status", async () => {
        const response = await request(app)
            .patch("/api/orders/1")
            .send({ status: "Cancelled" });

        expect(response.status).toBe(400);
    });

    test("PATCH /api/orders/:id should return 404 when order does not exist", async () => {
        const response = await request(app)
            .patch("/api/orders/999")
            .send({ status: "Completed" });

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("Order not found");
    });

    test("POST /api/orders should reject an empty product name", async () => {
        const response = await request(app)
            .post("/api/orders")
            .send({
                productName: "   ",
                quantity: 5,
                dueDate: "2026-12-15"
            });

        expect(response.status).toBe(400);
    });

    test("POST /api/orders should reject an invalid due date", async () => {
        const response = await request(app)
            .post("/api/orders")
            .send({
                productName: "Laptop",
                quantity: 5,
                dueDate: "2026-02-30"
            });

        expect(response.status).toBe(400);
    });

    test("GET /api/orders should include priority for each order", async () => {
        await request(app)
            .post("/api/orders")
            .send({
                productName: "Laptop",
                quantity: 120,
                dueDate: "2026-12-20"
            });

        const response = await request(app).get("/api/orders");

        expect(response.status).toBe(200);
        expect(response.body[0].priority).toBe("High");
    });

    // NEW TEST 10: Unknown API endpoint
    test("Unknown API endpoint should return 404", async () => {
        const response = await request(app)
            .get("/api/unknown");

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("API endpoint not found");
    });

    // NEW TEST 11: Invalid JSON request
    test("POST /api/orders should reject malformed JSON", async () => {
        const response = await request(app)
            .post("/api/orders")
            .set("Content-Type", "application/json")
            .send("{invalid json");

        expect(response.status).toBe(400);
        expect(response.body.message).toBe("Invalid JSON request body");
    });
});
