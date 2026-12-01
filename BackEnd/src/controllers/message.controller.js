import cloudinary from "../lib/cloudinary.js";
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
        const {text,image}=req.body;
        const {id:receiverId}=req.params
        const senderId=req.user._id
        let imageUrl;
        if (image){
           const uploadResponse=await cloudinary.uploader.upload(image);
           imageUrl = uploadResponse.secure_url; 
        }

        const newMessage= new Message({
            senderId,
            receiverId,
            text,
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