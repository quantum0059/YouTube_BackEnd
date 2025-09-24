import {Router} from "express";
import {toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos} from "../controllers/like.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();
router.post("/video/:videoId", verifyJWT, toggleVideoLike);
router.post("/comment/:commentId", verifyJWT, toggleCommentLike);
router.post("/tweet/:tweetId", verifyJWT, toggleTweetLike);
router.route("/liked-videos").get(verifyJWT, getLikedVideos);

export default router;