import express from 'express'

import './db/mongoose.js'
import userRouter from './routers/user.js'
import taskRouter from './routers/task.js'

// RUN THIS IN A SEPARATE TERMINAL
// E:/MongoDB/bin/mongod.exe --dbpath=E:/MongoDB-Data

var app = express()
var port = process.env.PORT

app.use(express.json())
app.use(userRouter)
app.use(taskRouter)

app.get('/{*splat}', (req, res) => {
    res.status(501).send('endpoint not found')
})

app.listen(port, () => {
    console.log('Server is up on port ' + port)
})