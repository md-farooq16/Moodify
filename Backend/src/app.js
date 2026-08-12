const express = require("express")
const app = express()
const cookieParser = require("cookie-parser")

const authRoutes = require("./routes/auth.routes")
const songRoutes = require("./routes/song.routes")

const cors = require("cors");


app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}))
app.use(express.json())
app.use(cookieParser())

app.use("/api/auth",authRoutes);
app.use("/api/songs",songRoutes);
app.use("/songs", express.static("public/songs"));
app.use("/posters", express.static("public/posters"));




module.exports = app
