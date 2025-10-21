import express from 'express'

import './db/mongoose.js'
import userRouter from './routers/user.js'
import taskRouter from './routers/task.js'

var app = express()

app.use(express.json())
app.use(userRouter)
app.use(taskRouter)

app.get('/{*splat}', (req, res) => {
    res.status(501).send('endpoint not found')
})

export default app;