import mongoose from "mongoose";
import {User} from "../models/user.model.js";
import {Video} from "../models/video.model.js"
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandeler } from "../utils/asyncHandeler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

 const getAllVideos = asyncHandeler(async (req, res) => {
    let { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query;
  
    // 1. Pagination sanitization
    page = Math.max(parseInt(page, 10) || 1, 1);
    limit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100); // cap at 100
  
    // 2. Match stage
    const matchStage = { isPublished: true };
  
    if (query && query.trim()) {
      // escape regex special chars
      const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      matchStage.title = { $regex: safeQuery, $options: "i" };
    }
  
    if (userId && mongoose.isValidObjectId(userId)) {
      matchStage.owner = new mongoose.Types.ObjectId(userId);
    }
  
    // 3. Sort stage
    const ALLOWED_SORT_FIELDS = ["createdAt", "views", "title", "duration"];
    let sortStage = { createdAt: -1 }; // default newest first
    if (sortBy && ALLOWED_SORT_FIELDS.includes(sortBy)) {
      sortStage = { [sortBy]: sortType === "desc" ? -1 : 1 };
    }
  
    // 4. Aggregation pipeline
    const pipeline = [
      { $match: matchStage },
      { $sort: sortStage },
      {
        $lookup: {
          from: "users", // collection name in MongoDB
          localField: "owner",
          foreignField: "_id",
          as: "owner",
        },
      },
      { $unwind: { path: "$owner", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          title: 1,
          description: 1,
          thumbnail: 1,
          duration: 1,
          views: 1,
          isPublished: 1,
          createdAt: 1,
          "owner._id": 1,
          "owner.username": 1,
          "owner.fullname": 1,
          "owner.avatar": 1,
        },
      },
    ];
  
    // 5. Pagination options
    const options = { page, limit };
  
    // 6. Execute aggregatePaginate
    const result = await Video.aggregatePaginate(Video.aggregate(pipeline), options);
  
    return res
      .status(200)
      .json(new ApiResponse(200, result, "Videos fetched successfully"));
  });


const publishAVideo = asyncHandeler(async (req, res) => {
    const {title, description} = req.body
    //TODO: get video, upload to cloudinary, create videos
    //1. Validate feilds
    if(!title || !description){
        throw new ApiError(400, "Title and description are required");
    }

    //2.Validate files (assuming multer is saving them in req.files)
    if(!req.files || !req.files.videoFile || !req.files.thumbnail) {
        throw new ApiError(400, "Video file and thumbnail are required");
    }

    const videoFileLocalPath = req.files.videoFile[0].path;
    const thumbnailLocalPath = req.files.thumbnail[0].path;

    //3. Upload to Cloudinary
    const videoUpload = await uploadOnCloudinary(videoFileLocalPath);
    const thumbnailUpload = await uploadOnCloudinary(thumbnailLocalPath);

    if(!videoUpload || !thumbnailUpload){
        throw new ApiError(500, "Error uploading video or thumbnail to cloudinary");
    }

    //4.Create Video document
    const video = await Video.create({
        videoFile:videoUpload.url,
        thumbnail: thumbnailUpload.url,
        title,
        description,
        duration: Math.floor(videoUpload.duration),
        owner: req.user._id // logged-in user id
    });

    return res
           .status(201)
           .json(new ApiResponse(201, video, "Video published successfully"))
});

const getVideoById = asyncHandeler(async (req, res) => {
    const {videoId} = req.params
    //TODO: get Video by Id
    if(!videoId){
        throw new ApiError(400, "Video Id is required");
    }
    //2 find user byId;
    const video = await Video.findById(videoId)
                             .populate("owner", "username email fullname avatar")
                             .exec();
    //3. if video not found
    if(!video){
        throw new ApiError(404, "No video found");
    }

    //4.send response;
    return res
           .status(200)
           .json(new ApiResponse(200, video, "Video fetched Successfully"));
})

const updateVideo = asyncHandeler(async (req, res) => {
    const {videoId} = req.params
    //TODO: update video details like title, description, thumbnail
    const {title, description} = req.body;

    //Validate the video first
    if(!videoId){
        throw new ApiError(400, "Video Id is required");
    }

    //find the video
    const video = await Video.findById(videoId);
    if(!video){
        throw new ApiError(404, "No video is found")
    }

    if(title){
        video.title = title;
    }
    if (description) {
        video.description = description;
    }
    
    if(req.files && req.files.thumbnail) {
        const newThumbnailLocalPath = req.files.thumbnail[0].path;
        const newThumbnailUpload = await uploadOnCloudinary(newThumbnailLocalPath);

        if(!newThumbnailUpload){
            throw new ApiError(500, "Error uploading new thumbnail to Cloudinary")
        }
        video.thumbnail = newThumbnailUpload.url;
    }
    await video.save();

    return res
           .status(200)
           .json(new ApiResponse(200, video, "Video updated Successfully"));

})

const deleteVideo = asyncHandeler(async (req, res) => {
    const {videoId} = req.params
    //TODO: delete Video
    if(!videoId){
        throw new ApiError(400, "Video Id is required");
    }

    const video = await Video.findById(videoId);
    if (!video) {
        throw new ApiError(404, "Video not found");
    }

    await video.deleteOne();

    return res
           .status(200)
           .json(new ApiResponse(200, {}, "Video deleted successfully"));
});

const togglePublishStatus = asyncHandeler(async (req, res) => {
    const { videoId } = req.params;

    if (!videoId) {
        throw new ApiError(400, "Video ID is required");
    }

    const video = await Video.findById(videoId);
    if (!video) {
        throw new ApiError(404, "Video not found");
    }

    video.isPublished = !video.isPublished;
    await video.save();

    return res
        .status(200)
        .json(new ApiResponse(200, video, "Publish status updated successfully"));
});

export{
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}