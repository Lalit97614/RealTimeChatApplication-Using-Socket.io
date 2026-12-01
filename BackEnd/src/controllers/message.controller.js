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