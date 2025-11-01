const user=require("../models/user.model.js")
const jwt=require("jsonwebtoken")
const bcrypt=require("bcrypt")


const register=async(req,res)=>{
    try{
        const {name,email,password,role}=req.body

        if(!name || !email || !password || !role){
            return res.status(400).json({message : "All Fields are required."})

        }

        const existinguser=await user.findOne({email})
        if(existinguser){
            return res.status(400).json({message : "user already register."})
        }

        const hashpassword=await bcrypt.hash(password,10)
        const createuser=await user.create({
            name,
            email,
            password:hashpassword,
            role
        })
        return res.status(201).json({message : "Register Successfully"})


    }
    catch(error){
      return res.status(500).json({ message: error.message });

    }
}

const login=async(req,res)=>{
    try{
        const {email,password}=req.body

        if(!email || !password){
            return res.status(400).json({message : "All fields are required."})
        }

        const emailuser=await user.findOne({email})

        if(!emailuser){
            return res.status(400).json({message : "invalid Email."})
        }
        const checkpassword=await bcrypt.compare(password,emailuser.password)
        if(!checkpassword){
            return res.status(401).json({message : "Invalid Password."})
        }
        const token=jwt.sign({id :emailuser.id}, process.env.JWT_SECRET , {expiresIn : "1d"})

        return res.status(200).json({
               message: "Login Successfully.",
            name:emailuser.name,
            email,
            role:emailuser.role,
            token
         
        })



    }
    catch(error){
  return res.status(500).json({ message: error.message });


    }


}


module.exports={
    register,
    login
}