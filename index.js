import express from "express";
import pkg from "pg";
const { Pool } = pkg;

const app = express();
const PORT = process.env.PORT || 3000;

// Railway sets DATABASE_URL automatically if you provision Postgres
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

app.get("/api/check_license/:key/:product", async (req, res) => {
  const { key, product } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM licenses WHERE license_key = $1 AND product_id = $2",
      [key, product]
    );

    if (result.rows.length > 0) {
      return res.json({
        valid: true,
        user_id: result.rows[0].user_id,
        product_id: result.rows[0].product_id
      });
    }

    return res.json({ valid: false });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

app.listen(PORT, () => {
  console.log(`License API running on port ${PORT}`);
});
