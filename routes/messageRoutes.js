const express = require("express");
const Message = require("../models/Message");

const router = express.Router();

// GET messages for a specific room
router.get("/:roomId", async (req, res) => {
  try {
    const messages = await Message.find({ chatRoomId: req.params.roomId })
      .populate("senderId", "name photoURL role")
      .sort({ createdAt: 1 }); // Oldest first for chat UI
      
    res.send(messages);
  } catch (error) {
    res.status(500).send({ message: "Server Error", error: error.message });
  }
});

module.exports = router;
