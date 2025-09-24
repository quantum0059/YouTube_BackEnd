import { ApiError } from "../utils/ApiError.js"
import { asyncHandeler } from "../utils/asyncHandeler.js"
import JWT from "jsonwebtoken"
import {User} from "../models/user.model.js"

export const verifyJWT = asyncHandeler(async (req, _, next) => {//here res is not used replace _
    try {
        const token =  req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")
        if(!token){
            throw new ApiError(401, "Unauthorize error")
        }
    
       const decodedToken =  JWT.verify(token, process.env.ACCESS_TOKEN_SECRET)
    
       const user = await User.findById(decodedToken?._id).select("-password -refreshToken")//see the access token method in user
    
       if(!user){
        throw new ApiError(401, "Invalid Access Token")
       }
    
       req.user = user;
       next()
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid Access Token")
    }
})