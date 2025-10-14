import express from 'express'
import Task from '../models/task.js'
import auth from '../middleware/auth.js'

var router = new express.Router()

// add task
router.post('/tasks', auth, async (req, res) => {
    // var task = new Task(req.body)
    var task = new Task({
        ...req.body,
        owner: req.user._id
    })

    try {
        await task.save()
        res.status(201).send(task)
    } catch (e) {
        res.status(400).send(e)
    }
})  

// get all tasks
// GET /tasks?completed=true
// GET /tasks?limit=10&skip=20
// GET /tasks?sortBy=createdAt:desc
router.get('/tasks', auth, async (req, res) => {
    try {
        //var tasks = await Task.find({ owner: req.user._id })
        var match = {}
        var sort = {}

        if (req.query.completed) {
            match.completed = req.query.completed === 'true'
        } 
        if (req.query.sortBy) {
            var parts = req.query.sortBy.split(':')
            sort[parts[0]] = parts[1] === 'desc' ? -1 : 1
        }

        await req.user.populate({
            path: 'tasks',
            match,
            options: {
                limit: parseInt(req.query.limit),
                skip: parseInt(req.query.skip),
                sort
            }
        })
        res.send(req.user.tasks)
    } catch (e) {
        res.status(500).send()
    }
})

// get task by id
router.get('/tasks/:id', auth, async (req, res) => {
    var _id = req.params.id

    try {
        //var task = await Task.findById(_id)
        var task = await Task.findOne({ _id, owner: req.user._id })
        
        if (!task) {
            return res.status(404).send()
        }
        res.send(task)
    } catch (e) {
        res.status(500).send()
    }
})

// update task by id
router.patch('/tasks/:id', auth, async (req, res) => {
    var updateFields = Object.keys(req.body)
    var allowedUpdates = ['description', 'completed']
    var isValidOperation = updateFields.every((field) => allowedUpdates.includes(field))

    if (!isValidOperation) {
        return res.status(400).send({ error: 'Invalid updates!' })
    }

    try {
        var task = await Task.findOne({ _id: req.params.id, owner: req.user._id })
        
        // commented this because it bypasses mongoose middleware
        //var task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
        
        if (!task) {
            return res.status(404).send()
        
        }
        updateFields.forEach((field) => task[field] = req.body[field])
        await task.save()
        
        res.send(task)
    } catch (e) {
        res.status(500).send(e)
    }
})

// delete task by id
router.delete('/tasks/:id', auth, async (req, res) => {
    try {
        var task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id })
        if (!task) {
            return res.status(404).send()
        }
        res.send(task)
    } catch (e) {
        res.status(500).send(e)
    }
})

export default router