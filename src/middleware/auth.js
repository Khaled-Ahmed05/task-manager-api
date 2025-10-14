import jwt from 'jsonwebtoken'
import User from '../models/user.js'

var auth = async (req, res, next) => {
    try {
        var token = req.header('Authorization').replace('Bearer ', '')
        var decoded = jwt.verify(token, process.env.JWT_SECRET)
        var user = await User.findOne({ _id: decoded._id, 'tokens.token': token })

        if (!user) {
            throw new Error()
        }

        req.user = user
        req.token = token
        next()
    } catch (e) {
        res.status(401).send({ error: 'Please authenticate.' })
    }
}

export default auth