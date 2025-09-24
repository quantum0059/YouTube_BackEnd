import {Router} from "express";
import {
    getVideoComments, 
         addComment, 
         updateComment, 
         deleteComment
} from "../controllers/comments.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/:videoId").get(getVideoComments);
router.route("/:videoId/add-comment").post(verifyJWT, addComment);
router.route("/:commentId/update").patch(verifyJWT, updateComment);
router.route("/:commentId/delete-comment").delete(verifyJWT, deleteComment);

export default router;