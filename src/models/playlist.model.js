import mongoose, {Schema} from 'mongoose';

const playListSchema = new Schema(
    {
       name: {
          type:String,
          require: true
       },
       discription: {
         type:String,
         required: true
       },
       videos: [
        {
            type: Schema.Types.ObjectId,
            ref: "Video"
        }
       ],
       owner:{
          type: Schema.Types.ObjectId,
          ref: "User"
       }
    },
    {timestamps: true}
)

export const Playlist = mongoose.model("PlayList", playListSchema)