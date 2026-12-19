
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
  if (connectionPromise) return connectionPromise;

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

// ==========================================
// TELEGRAM API HELPER
// ==========================================

async function telegramAPI(method, body) {
  if (!TELEGRAM_BOT_TOKEN) {
    throw new Error("TELEGRAM_BOT_TOKEN is not configured");
  }

  const response = await fetch(
    `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  const data = await response.json();

  if (!response.ok || !data.ok) {
    throw new Error(data.description || `Telegram ${method} failed`);
  }

  return data.result;
}

async function sendTelegramMessage(chatId, text, options = {}) {
  return telegramAPI("sendMessage", {
    chat_id: chatId,
    text,
    ...options,
  });
}

async function answerTelegramCallback(callbackId, text, showAlert = false) {
  try {
    await telegramAPI("answerCallbackQuery", {
      callback_query_id: callbackId,
      text,
      show_alert: showAlert,
    });
  } catch (error) {
    console.error("Callback answer error:", error.message);
  }
}

// ==========================================
// TYPING HELPER
// ==========================================

async function stopAdminTyping(conversationId) {
  const result = await conversationsCollection.updateOne(
    { _id: conversationId },
    {
      $set: {
        adminTypingUntil: null,
        updatedAt: new Date(),
      },
    }
  );

  console.log("Admin typing stopped:", {
    conversationId: conversationId.toString(),
    matched: result.matchedCount,
    modified: result.modifiedCount,
  });

  return result;
}

// ==========================================
// TELEGRAM NOTIFICATION
// ==========================================

async function notifyTelegram(conversation, message) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn("Telegram notification is not configured");
    return false;
  }

  try {
    const text = [
      "📩 NEW WEBSITE MESSAGE",
      "",
      `👤 Visitor: ${conversation.visitorName}`,
      `🆔 Conversation ID: ${conversation._id}`,
      `💬 Message ID: ${message._id}`,
      "",
      "💬 Message:",
      message.text,
      "",
      "↩️ Reply directly to this notification.",
    ].join("\n");

    const telegramMessage = await sendTelegramMessage(
      TELEGRAM_CHAT_ID,
      text,
      {
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: "👁 Mark as Seen",
                callback_data: `seen:${message._id}`,
              },
              {
                text: "⌨️ /typing",
                callback_data: `typing:${conversation._id}`,
              },
            ],
          ],
        },
      }
    );

    if (!telegramMessage?.message_id) {
      console.error("Telegram notification returned no message ID");
      return false;
    }

    // Save Telegram notification mapping.

    await telegramMessagesCollection.insertOne({
      telegramMessageId: telegramMessage.message_id,
      telegramChatId: String(telegramMessage.chat.id),
      conversationId: conversation._id,
      websiteMessageId: message._id,
      createdAt: new Date(),
    });

    // Mark website message as delivered.

    await messagesCollection.updateOne(
      {
        _id: message._id,
        conversationId: conversation._id,
        sender: "visitor",
      },
      {
        $set: {
          status: "delivered",
          deliveredAt: new Date(),
        },
      }
    );

    console.log("Telegram notification sent:", message._id.toString());

    return true;
  } catch (error) {
    console.error("Telegram Notification Error:", error.message);
    return false;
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

// 1. CREATE CONVERSATION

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
      adminTypingUntil: null,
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
      status: "sent",
      createdAt: now,
    };

    const messageResult = await messagesCollection.insertOne(newMessage);

    newMessage._id = messageResult.insertedId;

    await notifyTelegram(savedConversation, newMessage);

    const finalMessage = await messagesCollection.findOne({
      _id: messageResult.insertedId,
    });

    res.status(201).json({
      success: true,
      message: "Conversation created successfully",
      data: {
        conversationId: result.insertedId,
        visitorId,
        conversation: savedConversation,
        firstMessage: finalMessage,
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

// 2. VISITOR SENDS MESSAGE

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

    if (typeof visitorId !== "string" || !visitorId.trim()) {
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
      status: "sent",
      createdAt: now,
    };

    const result = await messagesCollection.insertOne(newMessage);

    newMessage._id = result.insertedId;

    await conversationsCollection.updateOne(
      { _id: conversationId },
      {
        $set: {
          updatedAt: now,
          lastMessageAt: now,
          lastMessage: message.trim(),
          adminTypingUntil: null,
        },
      }
    );

    await notifyTelegram(conversation, newMessage);

    const finalMessage = await messagesCollection.findOne({
      _id: result.insertedId,
    });

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: finalMessage,
    });
  } catch (error) {
    console.error("Visitor Message Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to send message",
    });
  }
});

// 3. VISITOR GETS MESSAGES + TYPING STATUS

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

    const adminTyping =
      conversation.adminTypingUntil &&
      new Date(conversation.adminTypingUntil).getTime() > Date.now();

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
      adminTyping: Boolean(adminTyping),
      adminTypingUntil: conversation.adminTypingUntil || null,
    });
  } catch (error) {
    console.error("Visitor Messages Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
});

// 4. ADMIN GETS CONVERSATIONS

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

// 5. ADMIN GETS CONVERSATION MESSAGES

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

// 6. ADMIN SENDS REPLY FROM WEBSITE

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

      if (conversation.status === "closed") {
        return res.status(403).json({
          success: false,
          message: "This conversation is closed",
        });
      }

      const now = new Date();

      const newMessage = {
        conversationId,
        sender: "admin",
        text: message.trim(),
        createdAt: now,
      };

      const result = await messagesCollection.insertOne(newMessage);

      newMessage._id = result.insertedId;

      // Immediately stop typing.

      await conversationsCollection.updateOne(
        { _id: conversationId },
        {
          $set: {
            updatedAt: now,
            lastMessageAt: now,
            lastMessage: message.trim(),
            adminTypingUntil: null,
          },
        }
      );

      res.status(201).json({
        success: true,
        message: "Reply sent successfully",
        data: newMessage,
        adminTyping: false,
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

app.post("/telegram/webhook", async (req, res) => {
  try {
    // --------------------------------------
    // WEBHOOK SECURITY
    // --------------------------------------

    const incomingSecret =
      req.headers["x-telegram-bot-api-secret-token"];

    if (
      !TELEGRAM_WEBHOOK_SECRET ||
      incomingSecret !== TELEGRAM_WEBHOOK_SECRET
    ) {
      console.error("Telegram webhook: Invalid secret");
      return res.sendStatus(401);
    }

    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      console.error("Telegram configuration is missing");
      return res.sendStatus(500);
    }

    const update = req.body;

    console.log("Telegram update received:", update.update_id);

    // ======================================
    // 1. INLINE BUTTON CALLBACKS
    // ======================================

    if (update.callback_query) {
      const callback = update.callback_query;

      const chatId = String(callback.message?.chat?.id || "");
      const callbackData = callback.data || "";
      const telegramMessageId = callback.message?.message_id;

      console.log("Telegram callback:", callbackData);

      if (chatId !== String(TELEGRAM_CHAT_ID)) {
        await answerTelegramCallback(
          callback.id,
          "Unauthorized action",
          true
        );

        return res.sendStatus(200);
      }

      const [action, id] = callbackData.split(":");

      if (!["seen", "typing"].includes(action) || !ObjectId.isValid(id)) {
        await answerTelegramCallback(
          callback.id,
          "Invalid action",
          true
        );

        return res.sendStatus(200);
      }

      // Find the exact Telegram notification.

      const telegramRecord = await telegramMessagesCollection.findOne({
        telegramMessageId,
        telegramChatId: chatId,
      });

      if (!telegramRecord) {
        await answerTelegramCallback(
          callback.id,
          "Notification not found",
          true
        );

        console.error(
          "Telegram mapping not found:",
          telegramMessageId
        );

        return res.sendStatus(200);
      }

      // --------------------------------------
      // 1A. TYPING BUTTON
      // --------------------------------------

      if (action === "typing") {
        const requestedConversationId = new ObjectId(id);

        if (
          !requestedConversationId.equals(
            telegramRecord.conversationId
          )
        ) {
          await answerTelegramCallback(
            callback.id,
            "Conversation mismatch",
            true
          );

          return res.sendStatus(200);
        }

        const result = await conversationsCollection.updateOne(
          {
            _id: telegramRecord.conversationId,
            status: { $ne: "closed" },
          },
          {
            $set: {
              adminTypingUntil: new Date(Date.now() + 30000),
              updatedAt: new Date(),
            },
          }
        );

        if (result.matchedCount === 0) {
          await answerTelegramCallback(
            callback.id,
            "Conversation not found or closed",
            true
          );

          return res.sendStatus(200);
        }

        await answerTelegramCallback(
          callback.id,
          "Typing enabled for 30 seconds!"
        );

        // Remove only the Typing button.
        // Keep Mark as Seen.

        try {
          await telegramAPI("editMessageReplyMarkup", {
            chat_id: chatId,
            message_id: telegramMessageId,
            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: "👁 Mark as Seen",
                    callback_data: `seen:${telegramRecord.websiteMessageId}`,
                  },
                ],
              ],
            },
          });
        } catch (error) {
          console.error("Typing keyboard update error:", error.message);
        }

        console.log(
          "Admin typing enabled:",
          telegramRecord.conversationId.toString()
        );

        return res.sendStatus(200);
      }

      // --------------------------------------
      // 1B. MARK AS SEEN BUTTON
      // --------------------------------------

      if (action === "seen") {
        const websiteMessageId = new ObjectId(id);

        if (
          !websiteMessageId.equals(telegramRecord.websiteMessageId)
        ) {
          await answerTelegramCallback(
            callback.id,
            "Message mismatch",
            true
          );

          return res.sendStatus(200);
        }

        const visitorMessage = await messagesCollection.findOne({
          _id: websiteMessageId,
          conversationId: telegramRecord.conversationId,
          sender: "visitor",
        });

        if (!visitorMessage) {
          await answerTelegramCallback(
            callback.id,
            "Message not found",
            true
          );

          return res.sendStatus(200);
        }

        // Avoid treating an already-seen message as missing.

        if (visitorMessage.status !== "seen") {
          await messagesCollection.updateOne(
            {
              _id: websiteMessageId,
              conversationId: telegramRecord.conversationId,
              sender: "visitor",
            },
            {
              $set: {
                status: "seen",
                seenAt: new Date(),
              },
            }
          );
        }

        await answerTelegramCallback(
          callback.id,
          "Message marked as seen!"
        );

        // Remove only Mark as Seen.
        // Keep Typing button.

        try {
          await telegramAPI("editMessageReplyMarkup", {
            chat_id: chatId,
            message_id: telegramMessageId,
            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: "⌨️ /typing",
                    callback_data: `typing:${telegramRecord.conversationId}`,
                  },
                ],
              ],
            },
          });
        } catch (error) {
          console.error("Seen keyboard update error:", error.message);
        }

        console.log(
          "Message marked as seen:",
          websiteMessageId.toString()
        );

        return res.sendStatus(200);
      }
    }

    // ======================================
    // 2. NORMAL TELEGRAM MESSAGE
    // ======================================

    const telegramMessage = update.message;

    if (!telegramMessage) {
      return res.sendStatus(200);
    }

    if (
      String(telegramMessage.chat?.id) !== String(TELEGRAM_CHAT_ID)
    ) {
      return res.sendStatus(200);
    }

    const text = telegramMessage.text?.trim();

    if (!text) {
      return res.sendStatus(200);
    }

    const repliedMessageId =
      telegramMessage.reply_to_message?.message_id;

    // Admin must reply to the original notification.

    if (!repliedMessageId) {
      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "⚠️ Please REPLY to the original website notification."
      );

      return res.sendStatus(200);
    }

    // Find original notification mapping.

    const telegramRecord = await telegramMessagesCollection.findOne({
      telegramMessageId: repliedMessageId,
      telegramChatId: String(telegramMessage.chat.id),
    });

    if (!telegramRecord) {
      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "⚠️ Notification mapping not found. Please reply to the original website notification."
      );

      console.error(
        "Telegram notification mapping not found:",
        repliedMessageId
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
        "⚠️ This conversation is closed."
      );

      return res.sendStatus(200);
    }

    // ======================================
    // 3. OPTIONAL TYPING COMMANDS
    // ======================================

    const command = text
      .split(/\s+/)[0]
      .split("@")[0]
      .toLowerCase();

    if (command === "/typing") {
      const result = await conversationsCollection.updateOne(
        {
          _id: conversationId,
          status: { $ne: "closed" },
        },
        {
          $set: {
            adminTypingUntil: new Date(Date.now() + 30000),
            updatedAt: new Date(),
          },
        }
      );

      if (result.matchedCount === 0) {
        await sendTelegramMessage(
          TELEGRAM_CHAT_ID,
          "⚠️ Conversation not found or closed."
        );

        return res.sendStatus(200);
      }

      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "⌨️ Typing indicator enabled for 30 seconds."
      );

      return res.sendStatus(200);
    }

    if (command === "/stoptyping") {
      await stopAdminTyping(conversationId);

      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "✅ Typing indicator stopped."
      );

      return res.sendStatus(200);
    }

    // ======================================
    // 4. UNKNOWN COMMAND
    // ======================================

    if (text.startsWith("/")) {
      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "⚠️ Unknown command."
      );

      return res.sendStatus(200);
    }

    // ======================================
    // 5. NORMAL ADMIN REPLY
    // ======================================

    if (text.length > 3000) {
      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "⚠️ Your reply is too long. Maximum 3000 characters."
      );

      return res.sendStatus(200);
    }

    const now = new Date();

    // First stop typing and update conversation.

    const typingResult = await conversationsCollection.updateOne(
      {
        _id: conversationId,
        status: { $ne: "closed" },
      },
      {
        $set: {
          adminTypingUntil: null,
          updatedAt: now,
          lastMessageAt: now,
          lastMessage: text,
        },
      }
    );

    if (typingResult.matchedCount === 0) {
      await sendTelegramMessage(
        TELEGRAM_CHAT_ID,
        "⚠️ Conversation not found or closed."
      );

      return res.sendStatus(200);
    }

    // Then save the admin reply.

    const newMessage = {
      conversationId,
      sender: "admin",
      text,
      createdAt: now,
    };

    const result = await messagesCollection.insertOne(newMessage);

    newMessage._id = result.insertedId;

    console.log("Admin reply saved:", {
      conversationId: conversationId.toString(),
      messageId: result.insertedId.toString(),
      typingStopped: true,
    });

    await sendTelegramMessage(
      TELEGRAM_CHAT_ID,
      `✅ Reply delivered to ${conversation.visitorName}.`
    );

    return res.sendStatus(200);

  } catch (error) {
    console.error("Telegram Webhook Error:", error);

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
