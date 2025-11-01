const mongoose=require("mongoose")

const projectSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    description:{
         type:String,
        required:true

    },
    leader:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    Member:[{ type:mongoose.Schema.Types.ObjectId,
        ref:"User"

    }],
    deadline:{
        type:Date,
        required:true
    },
    status:{
        type:String,
        enum:["Active","Complete","On Hold"],
        default:"Active"
    },
    progress:{
        type:Number,
        default:0,
        min:0,
        max:100
    }

},
{timestamps:true})

module.exports=mongoose.model("Project",projectSchema)