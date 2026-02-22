// login logout process authentication
// imageuploader
import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';

const app = express();
app.use(express.urlencoded({extended:true}))

// Cloudinary Configuration
cloudinary.config({ 
    cloud_name: 'droqtz9an', 
    api_key: '789235791131735', 
    api_secret: 'OOjzgYMOkjRia7GZJn5B0zrXfVI',
});

// Middleware
app.use(express.urlencoded({ extended: true })); // Crucial to parse form data
app.use(express.json());

// MongoDB Connection
mongoose.connect("mongodb+srv://anjali1709abc_db_user:QPo3Jk8hJJToGJWu@cluster0.qjx4juk.mongodb.net/", { dbName: "NodeJs_Mastery_Course" })
.then(() => console.log("MongoDb Connected..!"))
.catch((err) => console.log("Mongo connection error:", err));

// Multer Storage Configuration
const storage = multer.diskStorage({
    // Note: If destination is omitted, files are stored in system temp
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + path.extname(file.originalname);
        cb(null, file.fieldname + "-" + uniqueSuffix);
    },
});

const upload = multer({ storage: storage });

// User Schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    filename: String,
    public_id: String,
    imgUrl: String,
});
const User = mongoose.model("user", userSchema);

// Routes
app.get('/', (req, res) => {
    res.render('login.ejs', { url: null });
});

app.get('/register', (req, res) => {
    res.render('register.ejs', { url: null });
});

// Corrected Register Route
app.post('/register', upload.single('file'), async (req, res) => {
    try {
        // 1. Get the path for Cloudinary
        const filePath = req.file.path; 

        // 2. Destructure data from body
        const { name, email, password } = req.body;

        // 3. Upload to Cloudinary
        const cloudinaryRes = await cloudinary.uploader.upload(filePath, {
            folder: "NodeJs_Mastery_course"
        });

        // 4. Save to Database - Ensure variable names match Schema
        const newUser = await User.create({
            name,
            email,
            password,
            filename: req.file.originalname, // Fixed: use req.file.originalname
            public_id: cloudinaryRes.public_id,
            imgUrl: cloudinaryRes.secure_url,
        });

        console.log("User saved successfully:", newUser);
        res.redirect('/');
        
        
    } catch (error) {
        console.error("Error during registration:", error);
        res.status(500).send("Registration failed. Check console.");
    }
});
app.post('/login',async(req,res)=>{
    const {email,password}=req.body;
    let user=await User.findOne({email})
    if(!user) res.render("login.ejs")
        else if(user.password!=password){
    res.render("login.ejs");

    }
    else{
        res.render('profile.ejs',{user})
    }
})

const port = 1000;
app.listen(port, () => {
    console.log(`server is running on ${port}`);
});