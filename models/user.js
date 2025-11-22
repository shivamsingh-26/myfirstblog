const { createHmac, randomBytes } = require("crypto");
const { Schema, model } = require("mongoose");
// const jwt = require("jsonwebtoken");
const { createTokenForUser } = require("../services/authentication");
const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    salt: {
      type: String,
      // required:true,
    },
    password: {
      type: String,
      required: true,
    },
    profileImageURL: {
      type: String,
      default: "/images/default.png",
    },
    role: {
      type: String,
      enum: ["USER", "ADMIN"],
      default: "USER",
    },
  },
  { timestamps: true }
);

// // hash password before save
userSchema.pre("save", function (next) {
  const user = this;

  if (!user.isModified("password")) return;

  const salt = randomBytes(16).toString();
  const hashedPassword = createHmac("sha256", salt)
    .update(user.password)
    .digest("hex");
  // });
  this.salt = salt;
  this.password = hashedPassword;
  next();
});

// // match password
userSchema.statics.matchPasswordAndGenerateToken
 = async function (email, password) {
  const user = await this.findOne({ email });
  //   console.log("LOGIN TRY => ", email);

  if (!user) throw new Error('User not found');

  const salt = user.salt;
  const hashedPassword = user.password;

  const userProvideHash = createHmac("sha256", salt)
    .update(password)
    .digest("hex");

  if (hashedPassword !== userProvideHash)
    throw new Error("incorrect password");
 const token= createTokenForUser(user);
 return token;
};

  


const User = model("User", userSchema);
module.exports = User;
