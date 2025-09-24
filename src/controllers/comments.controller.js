import mongoose from "mongoose";
import { Comment } from "../models/comment.model.js";
import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandeler } from "../utils/asyncHandeler.js";

const getVideoComments = asyncHandeler(async (req, res) => {
  const { videoId } = req.params;
  const { page = 1, limit = 10 } = req.query;

  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid video Id");
  }

  // check if video exists
  const videoExists = await Video.exists({ _id: videoId, isPublished: true });
  if (!videoExists) {
    throw new ApiError(404, "Video not found");
  }

  // aggregation pipeline to fetch comments + owner info
  const pipeline = [
    { $match: { video: new mongoose.Types.ObjectId(videoId) } },
    { $sort: { createdAt: -1 } },
    {
      $lookup: {
        from: "users",
        localField: "owner",
        foreignField: "_id",
        as: "owner",
        pipeline: [{ $project: { username: 1, fullname: 1, avatar: 1 } }]
      }
    },
    { $unwind: "$owner" }
  ];

  const options = {
    page: parseInt(page),
    limit: parseInt(limit)
  };

  const comments = await Comment.aggregatePaginate(Comment.aggregate(pipeline), options);

  return res
    .status(200)
    .json(new ApiResponse(200, comments, "Comments fetched successfully"));
});

//add, update and deleteComment
const addComment = asyncHandeler(async (req, res) => {
  // TODO: add a comment to a video
  const { videoId } = req.params;
  const { content } = req.body;

  if (!content || content.trim() === "") {
    throw new ApiError(400, "Comment content is required");
  }

  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid video Id");
  }

  const videoExists = await Video.exists({ _id: videoId, isPublished: true });

  if (!videoExists) {
    throw new ApiError(404, "video not found");
  }
  const comment = await Comment.create({
    content: content.trim(),
    video: videoId,
    owner: req.user._id,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, comment, "Comment Added sucessfully"));
});

const updateComment = asyncHandeler(async (req, res) => {
  // TODO: update a comment
  const { commentId } = req.params;
  const { content } = req.body;

  if (!content || content.trim() === "") {
    throw new ApiError(400, "Update content cannot be empty");
  }

  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw new ApiError(400, "Invalid comment ID");
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, "Comment not found");
  }
  if (comment.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You are not allowed to edit this comment");
  }

  comment.content = content.trim();
  await comment.save();

  return res
    .status(200)
    .json(new ApiResponse(200, comment, "Comment updated successfully"));
});

const deleteComment = asyncHandeler(async (req, res) => {
  // TODO: delete a comment
  const { commentId } = req.params;

  if(!mongoose.Types.ObjectId.isValid(commentId)){
    throw new ApiError(400, "Invalid comment ID");
  }

  const comment = await Comment.findById(commentId);
  if(!comment){
    throw new ApiError(404, "Comment not found");
  }
  if(comment.owner.toString() !== req.user._id.toString()){
        throw new ApiError(403, "You are not allowed to delete this comment");
  }
  
    await comment.deleteOne();

    return res
          .status(200)
          .json(new ApiResponse(200, {}, "Comment deleted successfully"));
});

export { getVideoComments, 
         addComment, 
         updateComment, 
         deleteComment };
