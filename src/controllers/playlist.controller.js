import mongoose, {isValidObjectId} from "mongoose"
import {Playlist} from "../models/playlist.model.js"
import { Video } from "../models/video.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandeler} from "../utils/asyncHandeler.js"


const createPlaylist = asyncHandeler(async (req, res) => {
    const {name, description} = req.body

    //TODO: create playlist
    if(!name || !description){
         throw new ApiError(400, "Name and description are required")
    }

    const playlist =  await Playlist.create({
          name,
          description,
          owner: req.user._id,
          videos: []
    })

    return res.status(200).json(
        new ApiResponse(200, playlist, "Playlist created successfully")
      )
})

const getUserPlaylists = asyncHandeler(async (req, res) => {
    const {userId} = req.params
    //TODO: get user playlists

    if (!isValidObjectId(userId)) {
        throw new ApiError(400, "Invalid userId")
    }

    const userPlayList = await Playlist.find({owner: userId})
                                       .populate("videos", "title thumbnail duration")
                                       .populate("owner", "username fullname avatar")

    return res.status(200).json(new ApiResponse(200, userPlayList, "User playlists fetched"))

})

const getPlaylistById = asyncHandeler(async (req, res) => {
    const {playlistId} = req.params
    //TODO: get playlist by id
     if (!isValidObjectId(playlistId)) {
        throw new ApiError(400, "Invalid playlistId")
    }

    const playlist = await Playlist.findById(playlistId)
        .populate("videos", "title thumbnail duration")
        .populate("owner", "username fullname avatar")

    if (!playlist) {
        throw new ApiError(404, "Playlist not found")
    }

     return res.status(200).json(new ApiResponse(200, playlist, "Playlist fetched"))
})

const addVideoToPlaylist = asyncHandeler(async (req, res) => {
    const {playlistId, videoId} = req.params

    if(!isValidObjectId(playlistId) || !isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid playlist and video IDs");
    }

    const playlist = await Playlist.findById(playlistId)

    if(!playlist){
        throw new ApiError(404, "no playlist found")
    }

    //prevent duplicate
    if(playlist.videos.includes(videoId)){
        return res.status(200).json(new ApiResponse(200, playlist, "video Already exists"))
    }

    playlist.videos.push(videoId)
    await playlist.save()

    return res.status(200).json(new ApiResponse(200, playlist, "video is been added"))
})

const removeVideoFromPlaylist = asyncHandeler(async (req, res) => {
    const {playlistId, videoId} = req.params
    // TODO: remove video from playlist
    if(!isValidObjectId(playlistId) || !isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid playlist and video IDs");
    }

    const playlist = await Playlist.findById(playlistId)
    if (!playlist) throw new ApiError(404, "Playlist not found")

    playlist.videos = playlist.videos.filter(
        (vid) => vid.toString() != videoId.toString()
    )

    await playlist.save()

    return res.status(200).json(new ApiResponse(200, playlist, "Video removed from playlist"))

});

const deletePlaylist = asyncHandeler(async (req, res) => {
    const {playlistId} = req.params
    // TODO: delete playlist
    
    if (!isValidObjectId(playlistId)) {
        throw new ApiError(400, "Invalid playlistId")
    }

    const playlist = await Playlist.findOneAndDelete({
        _id:playlistId,
        owner:req.user._id //only owner can delete
    })

    if (!playlist) {
        throw new ApiError(404, "Playlist not found or not authorized")
    }

    return res.status(200).json(new ApiResponse(200, {}, "Playlist deleted successfully"))

})

const updatePlaylist = asyncHandeler(async (req, res) => {
    const {playlistId} = req.params
    const {name, description} = req.body
    //TODO: update playlist
    if (!isValidObjectId(playlistId)) {
        throw new ApiError(400, "Invalid playlistId")
    }

    const playlist = await Playlist.findOneAndUpdate(
        {_id:playlistId, owner: req.user._id},
        { $set: {name, description}},
        {new: true}
    )
    
    if (!playlist) {
        throw new ApiError(404, "Playlist not found or not authorized")
    }

    return res.status(200).json(new ApiResponse(200, playlist, "Playlist updated successfully"))
})

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}