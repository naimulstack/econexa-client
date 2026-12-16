
import "dotenv/config";
import express from "express";
import cors from "cors";
import { MongoClient, ObjectId } from "mongodb";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "20kb" }));

// ==========================================
// MONGODB
// ==========================================

let client;
let connectionPromise;

let projectsCollection;
let blogsCollection;
let learningPaths;
let faqsCollection;

let conversationsCollection;
let messagesCollection;
let telegramMessagesCollection;

export async function connectToMongoDB() {
  if (connectionPromise) {
    return connectionPromise;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured");
  }

  client = new MongoClient(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 15000,
    maxPoolSize: 10,
  });

  connectionPromise = client
    .connect()
    .then(() => {
      console.log("MongoDB Connected");

      const db = client.db("naimul-portfolio");

      projectsCollection = db.collection("projects");
      blogsCollection = db.collection("blogs");
      learningPaths = db.collection("learningPaths");
      faqsCollection = db.collection("faqs");

      conversationsCollection = db.collection("conversations");
      messagesCollection = db.collection("messages");
      telegramMessagesCollection = db.collection("telegramMessages");

      return db;
    })
    .catch(async (error) => {
      console.error("MongoDB Connection Error:", error.message);

      connectionPromise = null;

      if (client) {
        await client.close().catch(() => {});
        client = null;
      }

      throw error;
    });

  return connectionPromise;
}

// ==========================================
// TELEGRAM CONFIGURATION
// ==========================================

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const TELEGRAM_WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET;

// Send message to Telegram
async function sendTelegramMessage(chatId, text, options = {}) {
  if (!TELEGRAM_BOT_TOKEN) {
    throw new Error("Telegram Bot Token is not configured");
  }

  const response = await fetch(
    `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        ...options,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.description || "Telegram message failed");
  }

  return data.result;
}

// Notify admin about visitor message
async function notifyTelegram(conversation, message) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn("Telegram notification is not configured");
    return;
  }

  try {
    const text = [
      "📩 NEW WEBSITE MESSAGE",
      "",
      `👤 Visitor: ${conversation.visitorName}`,
      `🆔 Conversation ID: ${conversation._id}`,
      "",
      "💬 Message:",
      message,
      "",
      "↩️ Reply directly to this Telegram message to answer the visitor.",
    ].join("\n");

    const telegramMessage = await sendTelegramMessage(
      TELEGRAM_CHAT_ID,
      text
    );

    // Save Telegram message ID with conversation ID
    await telegramMessagesCollection.insertOne({
      telegramMessageId: telegramMessage.message_id,
      telegramChatId: String(telegramMessage.chat.id),
      conversationId: conversation._id,
      createdAt: new Date(),
    });
  } catch (error) {
    // Do not fail the website message if Telegram is unavailable
    console.error("Telegram Notification Error:", error.message);
  }
}

// ==========================================
// ADMIN AUTHENTICATION
// ==========================================

function verifyAdmin(req, res, next) {
  const adminToken = process.env.LIVE_CHAT_ADMIN_TOKEN;

  if (!adminToken) {
    return res.status(503).json({
      success: false,
      message: "Live chat admin authentication is not configured",
    });
  }

  const authorization = req.headers.authorization;

  if (authorization !== `Bearer ${adminToken}`) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized access",
    });
  }

  next();
}

// ==========================================
// MONGODB CONNECTION MIDDLEWARE
// ==========================================

app.use(async (req, res, next) => {
  try {
    await connectToMongoDB();
    next();
  } catch (error) {
    console.error("Database Connection Error:", error.message);

    res.status(503).json({
      success: false,
      message: "Database connection unavailable. Please try again.",
    });
  }
});

// ==========================================
// HOME ROUTE
// ==========================================

app.get("/", (req, res) => {
  res.send("Server is running");
});

// ==========================================
// PROJECTS API
// ==========================================

app.get("/projects", async (req, res) => {
  try {
    const projects = await projectsCollection
      .find({})
      .sort({ number: 1 })
      .toArray();

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error("Projects Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
});

app.get("/projects/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await projectsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error("Single Project Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch project",
    });
  }
});

// ==========================================
// BLOGS API
// ==========================================

app.get("/blogs", async (req, res) => {
  try {
    const blogs = await blogsCollection
      .find({ status: "published" })
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({
      success: true,
      count: blogs.length,
      data: blogs,
    });
  } catch (error) {
    console.error("Blogs Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch blogs",
    });
  }
});

app.get("/blogs/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID",
      });
    }

    const blog = await blogsCollection.findOne({
      _id: new ObjectId(id),
      status: "published",
    });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    res.status(200).json({
      success: true,
      data: blog,
    });
  } catch (error) {
    console.error("Single Blog Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch blog",
    });
  }
});

// ==========================================
// LEARNING PATHS API
// ==========================================

app.get("/learning-paths", async (req, res) => {
  try {
    const paths = await learningPaths
      .find({})
      .sort({ order: 1 })
      .toArray();

    res.status(200).json({
      success: true,
      count: paths.length,
      data: paths,
    });
  } catch (error) {
    console.error("Learning Paths Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch learning paths",
    });
  }
});

app.get("/learning-paths/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid learning path ID",
      });
    }

    const path = await learningPaths.findOne({
      _id: new ObjectId(id),
    });

    if (!path) {
      return res.status(404).json({
        success: false,
        message: "Learning path not found",
      });
    }

    res.status(200).json({
      success: true,
      data: path,
    });
  } catch (error) {
    console.error("Single Learning Path Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch learning path",
    });
  }
});

// ==========================================
// FAQ API
// ==========================================

app.get("/faqs", async (req, res) => {
  try {
    const faqs = await faqsCollection
      .find({ active: true })
      .sort({ order: 1 })
      .toArray();

    res.status(200).json({
      success: true,
      count: faqs.length,
      data: faqs,
    });
  } catch (error) {
    console.error("FAQ API Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch FAQs",
    });
  }
});

// ==========================================
// LIVE CHAT API
// ==========================================

// 1. Create New Conversation
app.post("/live-chat/conversations", async (req, res) => {
  try {
    const { visitorId, visitorName, message } = req.body;

    if (
      typeof visitorId !== "string" ||
      visitorId.length < 10 ||
      visitorId.length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid visitor ID is required",
      });
    }

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 3000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain 1-3000 characters",
      });
    }

    const now = new Date();

    const conversation = {
      visitorId,
      visitorName:
        typeof visitorName === "string"
          ? visitorName.trim().slice(0, 100)
          : "Website Visitor",
      status: "open",
      createdAt: now,
      updatedAt: now,
      lastMessageAt: now,
      lastMessage: message.trim(),
    };

    const result = await conversationsCollection.insertOne(conversation);

    const savedConversation = {
      ...conversation,
      _id: result.insertedId,
    };

    const newMessage = {
      conversationId: result.insertedId,
      sender: "visitor",
      text: message.trim(),
      createdAt: now,
    };

    await messagesCollection.insertOne(newMessage);

    // Send notification to Telegram
    await notifyTelegram(savedConversation, message.trim());

    res.status(201).json({
      success: true,
      message: "Conversation created successfully",
      data: {
        conversationId: result.insertedId,
        visitorId,
        conversation: savedConversation,
        firstMessage: newMessage,
      },
    });
  } catch (error) {
    console.error("Create Conversation Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to create conversation",
    });
  }
});

// 2. Visitor Sends Message
app.post("/live-chat/conversations/:id/messages", async (req, res) => {
  try {
    const { id } = req.params;
    const { visitorId, message } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    if (
      typeof visitorId !== "string" ||
      !visitorId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Visitor ID is required",
      });
    }

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 3000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain 1-3000 characters",
      });
    }

    const conversationId = new ObjectId(id);

    const conversation = await conversationsCollection.findOne({
      _id: conversationId,
      visitorId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    if (conversation.status === "closed") {
      return res.status(403).json({
        success: false,
        message: "This conversation is closed",
      });
    }

    const now = new Date();

    const newMessage = {
      conversationId,
      sender: "visitor",
      text: message.trim(),
      createdAt: now,
    };

    await messagesCollection.insertOne(newMessage);

    await conversationsCollection.updateOne(
      { _id: conversationId },
      {
        $set: {
          updatedAt: now,
          lastMessageAt: now,
          lastMessage: message.trim(),
        },
      }
    );

    // Notify Telegram
    await notifyTelegram(conversation, message.trim());

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: newMessage,
    });
  } catch (error) {
    console.error("Visitor Message Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to send message",
    });
  }
});

// 3. Visitor Gets Own Messages
app.get("/live-chat/conversations/:id/messages", async (req, res) => {
  try {
    const { id } = req.params;
    const { visitorId } = req.query;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    if (typeof visitorId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Visitor ID is required",
      });
    }

    const conversationId = new ObjectId(id);

    const conversation = await conversationsCollection.findOne({
      _id: conversationId,
      visitorId,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const messages = await messagesCollection
      .find({ conversationId })
      .sort({ createdAt: 1 })
      .toArray();

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    console.error("Visitor Messages Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
});

// 4. Admin Gets All Conversations
app.get(
  "/live-chat/admin/conversations",
  verifyAdmin,
  async (req, res) => {
    try {
      const conversations = await conversationsCollection
        .find({})
        .sort({ lastMessageAt: -1 })
        .limit(100)
        .toArray();

      res.status(200).json({
        success: true,
        count: conversations.length,
        data: conversations,
      });
    } catch (error) {
      console.error("Admin Conversations Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Failed to fetch conversations",
      });
    }
  }
);

// 5. Admin Gets Conversation Messages
app.get(
  "/live-chat/admin/conversations/:id/messages",
  verifyAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid conversation ID",
        });
      }

      const conversationId = new ObjectId(id);

      const conversation = await conversationsCollection.findOne({
        _id: conversationId,
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found",
        });
      }

      const messages = await messagesCollection
        .find({ conversationId })
        .sort({ createdAt: 1 })
        .toArray();

      res.status(200).json({
        success: true,
        count: messages.length,
        data: messages,
      });
    } catch (error) {
      console.error("Admin Messages Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Failed to fetch messages",
      });
    }
  }
);

// 6. Admin Sends Reply
app.post(
  "/live-chat/admin/conversations/:id/messages",
  verifyAdmin,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { message } = req.body;

      if (!ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid conversation ID",
        });
      }

      if (
        typeof message !== "string" ||
        !message.trim() ||
        message.trim().length > 3000
      ) {
        return res.status(400).json({
          success: false,
          message: "Message must contain 1-3000 characters",
        });
      }

      const conversationId = new ObjectId(id);

      const conversation = await conversationsCollection.findOne({
        _id: conversationId,
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found",
        });
      }

      const now = new Date();

      const newMessage = {
        conversationId,
        sender: "admin",
        text: message.trim(),
        createdAt: now,
      };

      await messagesCollection.insertOne(newMessage);

      await conversationsCollection.updateOne(
        { _id: conversationId },
        {
          $set: {
            updatedAt: now,
            lastMessageAt: now,
            lastMessage: message.trim(),
          },
        }
      );

      res.status(201).json({
        success: true,
        message: "Reply sent successfully",
        data: newMessage,
      });
    } catch (error) {
      console.error("Admin Reply Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Failed to send reply",
      });
    }
  }
);

// ==========================================
// TELEGRAM WEBHOOK
// ==========================================

// Telegram sends updates to this endpoint.
// You must set the webhook after deploying your backend.
app.post("/telegram/webhook", async (req, res) => {
  try {
    // Verify Telegram webhook secret
    const incomingSecret =
      req.headers["x-telegram-bot-api-secret-token"];

    if (
      !TELEGRAM_WEBHOOK_SECRET ||
      incomingSecret !== TELEGRAM_WEBHOOK_SECRET
    ) {
      return res.sendStatus(401);
    }

    const update = req.body;
    const telegramMessage = update.message;

    // Ignore updates that are not normal messages
    if (!telegramMessage) {
      return res.sendStatus(200);
    }

    // Only accept messages from your own Telegram account
    if (
      String(telegramMessage.chat?.id) !== String(TELEGRAM_CHAT_ID)
    ) {
      return res.sendStatus(200);
    }

    const text = telegramMessage.text?.trim();

    if (!text) {
      return res.sendStatus(200);
    }

    // Ignore commands such as /start
    if (text.startsWith("/")) {
      return res.sendStatus(200);
    }

    // Admin must reply directly to a visitor notification
    const repliedMessageId =
      telegramMessage.reply_to_message?.message_id;

    if (!repliedMessageId) {
      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "⚠️ Please use Telegram's Reply option on a visitor notification to send your answer."
      );

      return res.sendStatus(200);
    }

    // Find the conversation linked to the Telegram notification
    const telegramRecord = await telegramMessagesCollection.findOne({
      telegramMessageId: repliedMessageId,
      telegramChatId: String(telegramMessage.chat.id),
    });

    if (!telegramRecord) {
      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "⚠️ Conversation not found. Please reply to the original visitor notification."
      );

      return res.sendStatus(200);
    }

    const conversationId = telegramRecord.conversationId;

    const conversation = await conversationsCollection.findOne({
      _id: conversationId,
    });

    if (!conversation) {
      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "⚠️ This conversation no longer exists."
      );

      return res.sendStatus(200);
    }

    if (conversation.status === "closed") {
      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "⚠️ This conversation is closed. Your reply was not delivered."
      );

      return res.sendStatus(200);
    }

    if (text.length > 3000) {
      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "⚠️ Your reply is too long. Please keep it under 3000 characters."
      );

      return res.sendStatus(200);
    }

    const now = new Date();

    // Save admin reply in MongoDB
    const newMessage = {
      conversationId,
      sender: "admin",
      text,
      createdAt: now,
    };

    await messagesCollection.insertOne(newMessage);

    await conversationsCollection.updateOne(
      { _id: conversationId },
      {
        $set: {
          updatedAt: now,
          lastMessageAt: now,
          lastMessage: text,
        },
      }
    );

    // Confirm successful delivery
    await sendTelegramMessage(
      TELEGRAM_CHAT_ID,
      `✅ Reply delivered to ${conversation.visitorName}.\n\n💬 ${text}`
    );

    return res.sendStatus(200);
  } catch (error) {
    console.error("Telegram Webhook Error:", error.message);

    return res.sendStatus(500);
  }
});

// ==========================================
// LOCAL SERVER
// ==========================================

if (process.env.VERCEL !== "1") {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// ==========================================
// VERCEL SERVERLESS EXPORT
// ==========================================

export default app;
