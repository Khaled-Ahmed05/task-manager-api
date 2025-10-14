import mongoose from 'mongoose'
import validator from 'validator'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Task from './task.js'

var userSchema = new mongoose.Schema({
    name: { 
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        validate(value) {
            if (!validator.isEmail(value)) {
                throw new Error("Email is invalid!")
            }
        }
    },
    age: { 
        type: Number,
        default: 0,
        validate(value) {
            if (value < 0) {
                throw new Error("Age must be a positive number!")
            }
        }
    },
    password: {
        type: String,
        required: true,
        trim: true,
        minlength: 7,
        validate(value) {
            if (validator.contains(value, 'password')) {
                throw new Error("Password cannont containt the word 'password'")
            }
        }
    },
    avatar: {
        type: Buffer
    },
    tokens: [{
        token: { 
            type: String,
            required: true
        }
    }]
}, {
    timestamps: true
})

userSchema.virtual('tasks', {
    ref: 'Tasks',
    localField: '_id',
    foreignField: 'owner'
})

// instance method, available on the instances (objects) of the model
userSchema.methods.generateAuthToken = async function() {
    var user = this
    var token = jwt.sign({ _id: user._id.toString() }, process.env.JWT_SECRET)

    user.tokens = user.tokens.concat({ token })
    await user.save()

    return token
}

userSchema.methods.toJSON = function() {
    var user = this
    var userObject = user.toObject()

    delete userObject.password
    delete userObject.tokens
    delete userObject.avatar

    return userObject
}

// find user by email and password
// 'statics' are methods available on the model
userSchema.statics.findByCredentials = async (email, password) => {
    var user = await User.findOne({ email })

    if (!user) {
        throw new Error('Unable to login.')
    }

    var isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
        throw new Error('Unable to login.')
    }

    return user
}

// hash the plain text password before saving
userSchema.pre('save', async function (next) {
    var user = this

    if (user.isModified('password')) {
        user.password = await bcrypt.hash(user.password, 8)
    }

    next()
})

// delete user tasks when user is removed
userSchema.pre('deleteOne', { document: true, query: false }, async function (next) {
    var user = this
    await Task.deleteMany({ owner: user._id })
    next()
})

var User = mongoose.model('User', userSchema)

export default User