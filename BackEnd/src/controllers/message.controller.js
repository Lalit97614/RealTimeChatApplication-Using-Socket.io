import cloudinary from "../lib/cloudinary.js";
import mongoose from "mongoose";
import Message from "../models/Message.js";
import User from "../models/User.js";


export const getAllContects=async(req,resp)=>{
      try{
        const loggedUserId=req.user._id;
        const filterUsers=await User.find({_id:{ $ne : loggedUserId}}).select("-password");
        resp.status(200).json(filterUsers);
      }
      catch(error){
         console.log("Error in getAllContects:"+error);
         resp.status(500).json({
            message:"Server error"
         })
      }
}

export const getMessageByUserId = async (req, resp) => {
  try {
    const myId = req.user._id;
    const { id: userToChatId } = req.params;

    if (!mongoose.isValidObjectId(userToChatId)) {
      return resp.status(400).json({ error: "Invalid user id" });
    }

    const recipientExists = await User.exists({ _id: userToChatId });
    if (!recipientExists) {
      return resp.status(404).json({ error: "User not found" });
    }

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    }).sort({ createdAt: 1 });

    return resp.status(200).json(messages);
  } catch (error) {
    console.log("Error in getMessageByUserId:", error.message);
    return resp.status(500).json({ error: "Internal server error" });
  }
};


export const sendMessage=async(req,resp)=>{
    try {
        const {text,image}=req.body ?? {};
        const {id:receiverId}=req.params
        const senderId=req.user._id

        if (!mongoose.isValidObjectId(receiverId)) {
            return resp.status(400).json({ error: "Invalid receiver id" });
        }
        if (text !== undefined && typeof text !== "string") {
            return resp.status(400).json({ error: "Text must be a string" });
        }
        if (image !== undefined && typeof image !== "string") {
            return resp.status(400).json({ error: "Image must be a string" });
        }

        const cleanText = text?.trim();
        if (cleanText && cleanText.length > 5000) {
            return resp.status(400).json({ error: "Text must be 5000 characters or fewer" });
        }
        if (image && image.length > 9 * 1024 * 1024) {
            return resp.status(413).json({ error: "Image payload is too large" });
        }
        if (!cleanText && !image) {
            return resp.status(400).json({ error: "Message text or image is required" });
        }
        if (!(await User.exists({ _id: receiverId }))) {
            return resp.status(404).json({ error: "Receiver not found" });
        }

        let imageUrl;
        if (image){
           const uploadResponse=await cloudinary.uploader.upload(image);
           imageUrl = uploadResponse.secure_url; 
        }

        const newMessage= new Message({
            senderId,
            receiverId,
            text: cleanText,
            image:imageUrl,
        });
        await newMessage.save();
         //todo: send message in real time if user is online - socket.io


        resp.status(201).json(newMessage);

    } catch (error) {
        console.log("Error in sendMessage controller : ",error.message);
        resp.status(500).json({error:"Internal server error"});
    }
}

export const getChatPartners = async (req, resp) => {
  try {
    const loggedUserId = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: loggedUserId },
        { receiverId: loggedUserId },
      ],
    });

    const chatPartnerIds = [
      ...new Set(
        messages.map((msg) =>
          msg.senderId.toString() === loggedUserId.toString()
            ? msg.receiverId.toString()
            : msg.senderId.toString()
        )
      ),
    ];

    const chatPartners = await User.find({
      _id: { $in: chatPartnerIds },
    }).select("-password");

    return resp.status(200).json(chatPartners);
  } catch (error) {
    console.log("Error in getChatPartners:", error.message);
    return resp.status(500).json({ error: "Internal server error" });
  }
}
