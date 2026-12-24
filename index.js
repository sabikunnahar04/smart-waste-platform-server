
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 5000;


app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  })
);

app.use(express.json());


app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Smart Waste Platform API is running!",
  });
});


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
