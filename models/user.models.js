import mongoose, {Schema} from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const userSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  fullName: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  avatar: {
    type: String,
    required: true
  },
  coverImage: {
    type: String
  },
  watvhHistory: [
    {type: Schema.Types.ObjectId,
      ref: "Video"
    }
  ],
   password: {
      type: String,
      required: true
    },
    refreshToken: {
      type: String
    }
},{timestamps: true});

userSchema.pre("save",
  async function (next) {
    if(!this.isModified("password"))  return next();
    this.password = bcrypt.hash(this.password, 10)
    next();
  }
)

userSchema.methods.isPasswordCorrect = async function(password) {
  return await bcrypt.compare(password, this.password)
}

userSchema.methods.genrateAccessToken = function(){
  jwt.sign(
    {
      _id: this._id,
      email: this.email,
      usename: this.username,
      fullName: this.fullName
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiredIn: process.env.ACCESS_TOKEN_EXPIRY
    }
  )
}

userSchema.methods.generateRefreshToken = function () {
    jwt.sign(
    {
      _id: this._id,
      email: this.email,
      usename: this.username,
      fullName: this.fullName
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiredIn: process.env.ACCESS_TOKEN_EXPIRY
    }
  )
}

export const User = mongoose.model("User", userSchema)