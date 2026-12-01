
const { initializeDatabase } = require("./database");
const createApp = require("./app");

const PORT = 5000;

async function startServer() {
    const db = await initializeDatabase();

    const app = createApp(db);

    app.get("/", (req, res) => {
        res.send("SuDu AI Production Order API is running!");
    });

    app.listen(PORT, () => {
        console.log(`Backend server running at http://localhost:${PORT}`);
    });
}

startServer().catch(error => {
    console.error("Failed to start backend:", error);
});
