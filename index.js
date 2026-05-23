const express = require('express');
const app = express();
const ejs = require('ejs');
const path = require('path');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { error } = require('console');
const dotenv = require('dotenv');
const User = require('./models/index.js');
const Comment = require('./models/comments.js');
const {verifyToken} = require('./middlewares/index.js');
const cookieParser = require('cookie-parser');
const multer = require('multer');
app.use(cookieParser());
app.use(express.urlencoded({extended: false}));
app.use(express.json());
app.use(express.static(path.resolve('./public')))
const {blog_Model} = require('./models/blog_model.js')
dotenv.config();
const PORT = 8000;
app.set("view engine", "ejs");
app.set("views", path.resolve('./views'));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.resolve(`./public/images/uploads/`))
  },
  filename: function (req, file, cb) {
    const safeName = file.originalname.replace(/\s+/g, '-')
    const fileName = `${Date.now()}-${safeName}`
    cb(null, fileName)
  }
})

const upload = multer({ storage: storage });

mongoose.connect(process.env.MONGO_DB_URI).then(() => console.log(`Mongo DB is running succesfully`)).catch((error) => {
    console.log(error);
    
})
app.get('/', verifyToken, async (req, res) => {
    // Get the user information and render it on home page
    const allBlogs = await blog_Model.find();

    
   return res.render("homepage", {
    user: req.user,
    blogs: allBlogs,
   })
});
app.get('/signup', (req, res) => {
    return res.render("signup")
})

app.post('/api/signup', async (req, res) => {
    const {fullName, email, password} = req.body;
    if(!fullName || !email || !password){
      return res.send("Please enter the required fields!")
    }
    const newPassword = await bcrypt.hash(password, 12);
    
    const user = await User.create({
       fullName,
       email,
       password: newPassword,
       
    });
    if(!user){
        return res.status(500).send("Some error occurred!")
    }
    return res.redirect("/signin");


    
});

app.get('/signin', (req, res) => {
    return res.render("signin");
});
app.post('/api/signin', async (req, res) => {
    const {email, password} = req.body;
    if(!email || !password){
        return res.send("Enter all the fields!")
    }
    const user = await User.findOne({email: email});

    const isTrue = await bcrypt.compare(password, user.password);
    if(!isTrue){
        return res.send("Invalid email or password!")
    }

    const token = jwt.sign({
        id: user._id,
        email: email,
    },process.env.SECRET_KEY)
    
   return res.cookie('token', token, {
        httpOnly: true,
        secure: true,
    }).redirect('/');


});
app.get('/logout', (req, res) => {
    return res.clearCookie('token').redirect('/')
});

app.get('/add-blog', (req, res) => {
   return res.render("blog")
});
app.post('/api/add-blog', verifyToken, upload.single('file'), async (req, res) => {
    console.log(req.user);
    const {title, body} = req.body;
    const file = req.file;
    
    
   const blog = await blog_Model.create({
      body,
      title,
      createdBy: req.user.id,
      coverImageURL: `/images/uploads/${file.filename}`,
    });
    
    
   return res.redirect(`/blog/${blog._id}`);
});
app.get('/:id', verifyToken, async (req, res) => {
  const blog = await blog_Model.findById(req.params.id).populate("createdBy");
  const comments = await Comment.find({blogId: req.params.id}).populate("createdBy");;

  
  console.log(comments);


  return res.render('blog_view.ejs', {
    user: req.user,
    blog,
    comments,
  })
});
app.post('/blog/:blogId', verifyToken, async (req, res) => {
    
    await Comment.create({
        content: req.body.content,
        blogId: req.params.blogId,
        createdBy: req.user.id,
    });

    return res.redirect(`/${req.params.blogId}`)
})



app.listen(PORT, () => {
    console.log(`Application is running on PORT: ${PORT}`)
});