import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import mongoose from "mongoose";

const healthcheck = asyncHandler(async (req, res) => {
    // Check DB connection status
    const dbState = mongoose.connection.readyState; 
    // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting

    let dbStatus = "disconnected";
    if (dbState === 1) dbStatus = "connected";
    else if (dbState === 2) dbStatus = "connecting";
    else if (dbState === 3) dbStatus = "disconnecting";

    // Build health response
    return res.json(
        new ApiResponse(200, {
            server: "OK",
            database: dbStatus,
            uptime: process.uptime() + " seconds"
        }, "Health check")
    );
});

export { healthcheck };
