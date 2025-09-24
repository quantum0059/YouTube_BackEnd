import {Router} from "express";
import {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
} from "../controllers/playlist.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").post(verifyJWT, createPlaylist);
router.route("/:userId").get(verifyJWT, getUserPlaylists);
router.route("/:playlistId").get(verifyJWT, getPlaylistById);
router.route("/:playlistId/add-video/:videoId").post(verifyJWT, addVideoToPlaylist);
router.route("/:playlistId/delete-video/:videoId").delete(verifyJWT, removeVideoFromPlaylist);
router.route("/:playlistId").delete(verifyJWT, deletePlaylist);
router.route("/:playlistId").patch(verifyJWT, updatePlaylist);

export default router;