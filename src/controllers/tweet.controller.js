import mongoose, { isValidObjectId } from "mongoose"
import {Tweet} from "../models/tweet.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandeler} from "../utils/asyncHandler.js"

const createTweet = asyncHandeler(async (req, res) => {
    //TODO: create tweet
})

const getUserTweets = asyncHandeler(async (req, res) => {
    // TODO: get user tweets
})

const updateTweet = asyncHandeler(async (req, res) => {
    //TODO: update tweet
})

const deleteTweet = asyncHandeler(async (req, res) => {
    //TODO: delete tweet
})

export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}