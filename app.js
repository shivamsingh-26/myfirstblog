require("dotenv").config();

 const express = require("express");
const app = express();
const Blog=require('./models/blog')
///const multer = require("multer");
const PORT=process.env.PORT||8000;

const path = require("path");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

 const { checkForAuthenticationCookie } = require("./middlewares/authentication");
 const userRoute = require("./routes/user");
const router = require("./routes/user");
app.use(express.static(path.resolve('./public')));


const blogRoute = require("./routes/blog");
const { log } = require("console");
mongoose.connect(process.env.MONGO_URL)
//mongodb://localhost:27017/blogify
  .then(() => console.log("MongoDB connected"))
//   .catch((err) => console.log(err));

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));





app.use(express.urlencoded({ extended: false }));


 app.use(cookieParser());
app.use(checkForAuthenticationCookie("token"));

// // 🟢 Make user available to all EJS templates
// app.use((req, res, next) => {
//   res.locals.user = req.user;
//   next();
// });


// // Example home route
app.get("/", async(req, res) => {
  const allBlogs=await Blog.find({});
 res.render("home", { user: req.user,blogs:allBlogs, });

  });

app.use("/user", userRoute);
app.use("/blog", blogRoute);

app.listen(8000, () => console.log("Server running on port 8000"));
