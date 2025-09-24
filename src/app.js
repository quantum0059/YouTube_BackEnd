import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

const app = express()

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))
//app.use for configuration and for using middleware like cors is middle ware
 
//security config like  

app.use(express.json({limit: "16kb"}))
app.use(express.urlencoded({
    extended: true,
    limit: "16kb"
}))
app.use(express.static("public"))// public is the public folder in ur project
app.use(cookieParser())

//routes import
import userRouter from './routes/user.routes.js'
import videoRouter from './routes/video.routes.js';
import commentRouter from "./routes/comments.routes.js"
import dashboardRouter from "./routes/dashboard.routes.js"
import likesRouter from "./routes/likes.routes.js";
import playlistRouter from "./routes/playLIst.routes.js";
import subRouter from "./routes/subscription.routes.js";

//routes declaration
app.use("/api/v1/users", userRouter)
app.use("/api/v1/videos", videoRouter);
app.use("/api/v1/comments", commentRouter);
app.use("/api/v1/dashboard", dashboardRouter);
app.use("/api/v1/likes", likesRouter);
app.use("/api/v1/playlist", playlistRouter);
app.use("/api/v1/subscriber", subRouter);

//http://localhost:8000/api/v1/users/register

export { app }



