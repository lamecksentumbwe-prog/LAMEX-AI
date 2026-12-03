const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));

// Serve the LAMEX AI website
app.use(express.static(path.join(__dirname, "public")));

// Check server status
app.get("/api/status", (req, res) => {
    res.json({
        online: true,
        name: "LAMEX AI",
        message: "LAMEX AI server is running"
    });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`LAMEX AI running on port ${PORT}`);
});
