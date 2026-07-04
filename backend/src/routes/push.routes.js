import { Router } from "express";
import { Expo } from "expo-server-sdk";
import { db } from "../db/index.js";
import { pushTokens } from "../models/index.js";
import { eq } from "drizzle-orm";

const router = Router();
const expo = new Expo();

// Fetch all tokens for admin UI
router.get("/tokens", async (req, res) => {
  try {
    const tokens = await db.select().from(pushTokens);
    res.json(tokens);
  } catch (error) {
    console.error("Error fetching tokens:", error);
    res.status(500).json({ error: "Failed to fetch tokens" });
  }
});

router.post("/register", async (req, res) => {
  const { token } = req.body;
  
  if (!token) {
    return res.status(400).json({ error: "Token is required" });
  }

  if (!Expo.isExpoPushToken(token)) {
    return res.status(400).json({ error: "Invalid Expo push token" });
  }

  try {
    // Upsert token
    await db.insert(pushTokens).values({ token }).onConflictDoNothing({ target: pushTokens.token });
    res.json({ message: "Token registered successfully" });
  } catch (error) {
    console.error("Error saving token:", error);
    res.status(500).json({ error: "Failed to register token" });
  }
});

router.post("/send", async (req, res) => {
  const { tokens, title, body, data } = req.body;

  if (!tokens || !Array.isArray(tokens) || tokens.length === 0 || !title || !body) {
    return res.status(400).json({ error: "Tokens array, title, and body are required" });
  }

  const messages = [];
  for (const token of tokens) {
    if (!Expo.isExpoPushToken(token)) continue;
    messages.push({
      to: token,
      sound: "default",
      title,
      body,
      data: data || {},
    });
  }

  try {
    const chunks = expo.chunkPushNotifications(messages);
    const tickets = [];
    for (const chunk of chunks) {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
    }
    res.json({ success: true, tickets, sentCount: messages.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to send notification" });
  }
});

router.post("/broadcast", async (req, res) => {
  const { title, body, data } = req.body;

  if (!title || !body) {
    return res.status(400).json({ error: "Title and body are required" });
  }

  try {
    const allTokens = await db.select().from(pushTokens);
    
    const messages = [];
    for (const row of allTokens) {
      if (!Expo.isExpoPushToken(row.token)) continue;
      messages.push({
        to: row.token,
        sound: "default",
        title,
        body,
        data: data || {},
      });
    }

    const chunks = expo.chunkPushNotifications(messages);
    const tickets = [];
    for (const chunk of chunks) {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
    }
    res.json({ success: true, tickets, sentCount: messages.length });
  } catch (error) {
    console.error("Broadcast error:", error);
    res.status(500).json({ error: "Failed to broadcast notification" });
  }
});

export default router;
