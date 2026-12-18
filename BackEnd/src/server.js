import express from "express"
import cors from "cors"
import authRoutes from "./routes/auth.route.js"
import messageRoutes from "./routes/message.route.js"
import { fileURLToPath } from "url";
import path from "path"
import {connectDB} from "./lib/db.js"

import cookieParser from "cookie-parser"

import { ENV } from "./lib/env.js";
const app=express();
app.use(express.json({ limit: "10mb" }))
app.use(cors({origin:ENV.CLIENT_URL,credentials:true}))
app.use(cookieParser())

// Allow the configured frontend to send and receive the HTTP-only JWT cookie.
app.use((req, res, next) => {
    const origin = req.get("Origin");
    const clientUrl = ENV.CLIENT_URL?.replace(/\/$/, "");

    if (origin && clientUrl && origin === clientUrl) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Access-Control-Allow-Credentials", "true");
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }

    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
});



const PORT = ENV.PORT||5000;
const __filename=fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename);
console.log(__dirname)
console.log(__filename)



app.use("/api/auth",authRoutes);
app.use("/api/message",messageRoutes);

//Ready to Production ....
if(ENV.NODE_ENV==="production"){
     const frontendPath = path.join(
        __dirname,
        "../../FrontEnd/dist"
    );
    console.log("FrontEndPath--->" ,frontendPath)

    app.use(express.static(frontendPath))

    app.use("*",(req,resp)=>{
      resp.sendFile(path.join(frontendPath,"index.html"))
    })
}



const startServer = async () => {
    if (!ENV.MONGO_URI) throw new Error("MONGO_URI is required");
    if (!ENV.JWT_SECRET || ENV.JWT_SECRET.length < 32) {
        throw new Error("JWT_SECRET is required and must be at least 32 characters");
    }
    if (ENV.NODE_ENV === "production" && !ENV.ARCJET_API_KEY) {
        throw new Error("ARCJET_API_KEY is required in production");
    }

    await connectDB();
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer().catch((error) => {
    console.error("Backend startup failed:", error);
    process.exit(1);
});
