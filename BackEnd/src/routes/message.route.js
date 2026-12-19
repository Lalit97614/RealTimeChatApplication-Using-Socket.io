import { streamPresence } from "../lib/presence.js";
import express from "express"
import { getAllContects, getChatPartners, getMessageByUserId, sendMessage } from "../controllers/message.controller.js";
import { protectedRoute } from "../middleware/auth.middleware.js";
import { arecjetProtection } from "../middleware/arcjet.middleware.js";
const router = express.Router();

router.use(arecjetProtection,protectedRoute)
router.get("/presence", streamPresence);
router.get("/contects",getAllContects);
router.get("/chats",getChatPartners);
router.get("/:id", getMessageByUserId);
router.post("/send/:id",sendMessage);



export default router;
