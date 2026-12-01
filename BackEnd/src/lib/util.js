import jwt from'jsonwebtoken'
import { ENV } from './env.js';

export const jwtCookieOptions = {
    httpOnly: true,
    secure: ENV.NODE_ENV === "production",
    sameSite: ENV.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
};

export const  generateToken =(userId,resp)=>{
    const token= jwt.sign(
        { userId },
        ENV.JWT_SECRET,
        { expiresIn: "7d" }
    )
    
    resp.cookie("jwt", token, {
        ...jwtCookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
    return token ;
}
