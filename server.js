const express = require("express");
const server = express();

// ROUTE TBC
// const stocksRoutes = require("./routes/");

server.use(express.urlencoded({ extended: true }));
server.set("view engine", "ejs");

// TBC
// server.use("/", stocksRoutes);

const hostname = "localhost";
const port = 8000;

server.listen(port, hostname, () => {
    console.log(`Server running at http://${hostname}:${port}/`);
});