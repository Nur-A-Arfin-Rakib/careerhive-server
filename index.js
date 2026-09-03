const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected!"))
  .catch((err) => console.log(err));

// Routes
const authRoutes = require("./routes/authRoutes");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const companyRoutes = require("./routes/companyRoutes");
const stripeRoutes = require("./routes/stripeRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const messageRoutes = require("./routes/messageRoutes");
const aiRoutes = require("./routes/aiRoutes");

app.use("/auth", authRoutes);
app.use("/jobs", jobRoutes);
app.use("/applications", applicationRoutes);
app.use("/companies", companyRoutes);
app.use("/stripe", stripeRoutes);
app.use("/upload", uploadRoutes);
app.use("/messages", messageRoutes);
app.use("/ai", aiRoutes);

app.get("/", (req, res) => {
  res.send("CareerHive Server is running!");
});

const http = require("http");
const { Server } = require("socket.io");
const Message = require("./models/Message"); // We'll use this inside socket events

// Create HTTP server for Socket.io
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Vite default port
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join_room", (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  socket.on("send_message", async (data) => {
    // Save to DB
    try {
      const message = new Message({
        chatRoomId: data.roomId,
        senderId: data.senderId,
        text: data.text
      });
      await message.save();
      
      // Broadcast to room
      io.to(data.roomId).emit("receive_message", message);
    } catch(err) {
      console.error("Message save error", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));