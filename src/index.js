import app from './app.js';

var port = process.env.PORT

// RUN THIS IN A SEPARATE TERMINAL
// E:/MongoDB/bin/mongod.exe --dbpath=E:/MongoDB-Data

app.listen(port, () => {
    console.log('Server is up on port ' + port)
})