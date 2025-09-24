import mongoose from "mongoose"
import {Video} from "../models/video.model.js"
import {Subscription} from "../models/sub.model.js"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandeler} from "../utils/asyncHandeler.js"

const getChannelStats = asyncHandeler(async (req, res) => {
    // TODO: Get the channel stats like total video views, total subscribers, total videos, total likes etc.
     const channelId = req.user._id //logged in user's channel

     if(!mongoose.Types.ObjectId.isValid(channelId)){
        throw new ApiError(400, "Invalid channel Id");
     }

     //Total Videos
     const totalVideos = await Video.countDocuments({owner: channelId});
     
     //Total views (sum of all video views)
     const totalViewsAgg = await Video.aggregate([
        {$match: {owner:channelId}},
        {$group: {_id: null, views: {$sum: "$views"}}}
     ]);

     const totalViews = totalViewsAgg[0]?.views || 0;
     
     //Total Subscribers
     const totalSubscribers = await Subscription.countDocuments({channel: channelId})

     //Total likes on channel's videos
     const channelVideoIds = await Video.find({owner: channelId}).distinct("_id");
     const totalLikes = await Like.countDocuments({video: {$in: channelVideoIds}});

     return res.status(200).json(
        new ApiResponse(200, {
            totalSubscribers,
            totalLikes,
            totalVideos,
            totalViews
        }, "Channel stats fetehced successfully")
     )

});

const getChannelVideos = asyncHandeler(async (req, res) => {
    // TODO: Get all the videos uploaded by the channel

    const channelId = req.user._id;

    if(!mongoose.Types.ObjectId.isValid(channelId)){
        throw new ApiError(400, "Invalid channel Id");
    }

    const videos = await Video.find({owner: channelId})
                              .sort({createdAt: -1})
                              .select("title thumbnail views isPublished createdAt");
    
    return res.status(200).json(
        new ApiResponse(200, videos, "Channel videos fetched successfully")
    )
    
});

export {
    getChannelStats, 
    getChannelVideos
    }