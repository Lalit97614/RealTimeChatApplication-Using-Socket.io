import express from "express"
import { getAllContects } from "../controllers/message.controller.js";
import { protectedRoute } from "../middleware/auth.middleware.js";
const router = express.Router();

router.get("/contects",protectedRoute,getAllContects);
// router.get("/chats",getChatPartners);
// router.get("/:id",getMessageByUserId);
// router.post("/send/:id",sendMessage);



export default router;