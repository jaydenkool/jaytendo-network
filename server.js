
import http from "node:http";

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");

  if (req.url === "/") {
    res.end(JSON.stringify({
      name: "Jaytendo Network",
      status: "online",
      message: "Welcome to Jaytendo Network!"
    }));
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({
      error: "Not found"
    }));
  }
});

server.listen(PORT, () => {
  console.log(`Jaytendo Network running on port ${PORT}`);
});
