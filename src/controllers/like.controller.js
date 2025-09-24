import mongoose, {isValidObjectId} from "mongoose"
import {Like} from "../models/like.model.js"
import { Video } from "../models/video.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandeler} from "../utils/asyncHandeler.js"

const toggleVideoLike = asyncHandeler(async (req, res) => {
    const {videoId} = req.params
    //TODO: toggle like on video
    if(!isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid Id");
    }

    const existingLike = await Like.findOne({
        video: videoId,
        likedBy: req.user._id
    })

    if(existingLike){
        await Like.findByIdAndDelete(existingLike._id)
        return res.status(200).json(new ApiResponse(200, {}, "Like removed"))
    }

    await Like.create({
        video: videoId,
        likedBy: req.user._id
    })

    return res.status(201).json(new ApiResponse(201, {}, "Video liked"))


})

const toggleCommentLike = asyncHandeler(async (req, res) => {
    const {commentId} = req.params
    //TODO: toggle like on comment
    if(!isValidObjectId(commentId)){
        throw new ApiError(400, "Invalid commentId")
    }

    const existingLike = await Like.findOne({
        comment: commentId,
        likedBy: req.user._id
    })

    if (existingLike) {
        await Like.findByIdAndDelete(existingLike._id)
        return res.status(200).json(new ApiResponse(200, {}, "Like removed from comment"))
    }

    await Like.create({
        comment: commentId,
        likedBy: req.user._id
    })

    return res.status(201).json(new ApiResponse(201, {}, "Comment liked"));

})

const toggleTweetLike = asyncHandeler(async (req, res) => {
    const {tweetId} = req.params
    //TODO: toggle like on tweet
    
    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweetId")
    }

    const existingLike = await Like.findOne({
        tweet: tweetId,
        likedBy: req.user._id
    })

    if (existingLike) {
        await Like.findByIdAndDelete(existingLike._id)
        return res.status(200).json(new ApiResponse(200, {}, "Like removed from tweet"))
    }

    await Like.create({
        tweet: tweetId,
        likedBy: req.user._id
    })

    return res.status(201).json(new ApiResponse(201, {}, "Tweet liked"))
}
)

const getLikedVideos = asyncHandeler(async (req, res) => {
    //TODO: get all liked videos
    const LikedVideos = await Like.find({likedBy: req.user._id, video:{$exists: true}}).populate("video",  "title thumbnail url")

    return res.status(200).json(
        new ApiResponse(200, LikedVideos, "Videos fetched successfully")
    )
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}