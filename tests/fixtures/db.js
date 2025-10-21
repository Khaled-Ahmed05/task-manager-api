import jwt from "jsonwebtoken"
import mongoose from "mongoose"
import User from "../../src/models/user.js"
import Tasks from "../../src/models/task.js"

var userOneId = new mongoose.Types.ObjectId()
var userOne = {
    _id: userOneId,
    name: 'Ahmed',
    email: 'Ahmed@example.com',
    password: 'AhmedPass',
    tokens: [{
        token: jwt.sign({ _id: userOneId }, process.env.JWT_SECRET)
    }]
}

var userTwoId = new mongoose.Types.ObjectId()
var userTwo = {
    _id: userTwoId,
    name: 'Khaled',
    email: 'Khaled@example.com',
    password: 'KhaledPass',
    tokens: [{
        token: jwt.sign({ _id: userTwoId }, process.env.JWT_SECRET)
    }]
}

var taskOne = {
    _id: new mongoose.Types.ObjectId(),
    description: 'First task',
    completed: false,
    owner: userOneId
}

var taskTwo = {
    _id: new mongoose.Types.ObjectId(),
    description: 'Second task',
    completed: true,
    owner: userOneId
}

var taskThree = {
    _id: new mongoose.Types.ObjectId(),
    description: 'Third task',
    completed: true,
    owner: userTwoId
}

var setupDatabase = async () => {
    await User.deleteMany()
    await new User(userOne).save()
    await new User(userTwo).save()

    await Tasks.deleteMany()
    await new Tasks(taskOne).save()
    await new Tasks(taskTwo).save()
    await new Tasks(taskThree).save()
}

export { userOneId, userOne, setupDatabase, userTwoId, userTwo, taskOne, taskTwo, taskThree }