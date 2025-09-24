import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';//fie system
import dotenv from "dotenv";
dotenv.config(); 
    // Configuration
cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
    api_key: process.env.CLOUDINARY_API_KEY, 
    api_secret: process.env.CLOUDINARY_API_SECRET // Click 'View API Keys' above to copy your API secret
});
// console.log("🧪 Cloudinary env check:", {
//     name: process.env.CLOUDINARY_CLOUD_NAME,
//     key: process.env.CLOUDINARY_API_KEY,
//     secretLoaded: process.env.CLOUDINARY_API_SECRET ? "✅" : "❌ MISSING"
// });
  

const  uploadOnCloudinary = async (localFilePath) => {
    try {
        if(!localFilePath) return null;
        //upload the file on cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto"
        })
        //file has been uplaod successfully
        console.log("file is upload on cloudinary", response.url);
        fs.unlinkSync(localFilePath)
        return response;
    } catch (error) {
        console.error("❌ Cloudinary Upload Error:", error.message);
        fs.unlinkSync(localFilePath) // remove the locally saved temporary file as the upload opration got failed
        return null;
    }

}
    
export {uploadOnCloudinary};