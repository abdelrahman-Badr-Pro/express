// Part1: Node Internals :

//Question_1

// Event Loop => The mechanism that coordinates asynchronous operations
// and callback execution in Node.js.

//Question_2

//"Libuv is a cross-platform library written in C.
//  It powers the Event Loop and helps Node.
// js handle asynchronous operations without blocking the main thread."

//Question_3
//  Node.js handles asynchronous operations by
//  delegating them to the OS or Libuv Thread Pool,
//  allowing the main JavaScript thread to continue executing without blocking.

//Question_4

// The Call Stack executes synchronous JavaScript code,
//  the Event Queue holds callbacks of asynchronous operations
//  that are ready to run, and the Event Loop monitors the Call Stack and
//  coordinates moving ready callbacks into it when it becomes empty.


//Question_5

// The Node.js Thread Pool is a set of worker threads managed by Libuv.
//  Its default size is 4 threads,
//  and we can change its size using the UV_THREADPOOL_SIZE environment variable.

//Question_6

// Node.js handles blocking operations by executing them on the main thread,
//  which prevents other JavaScript code from running until the operation finishes.
//  Non-blocking operations delegate tasks to the OS or Libuv Thread Pool,
//  allowing the main thread to continue executing other code.

// Part 2 — Simple CRUD Operations Using Express.js


const express = require("express")
const fs = require("node:fs")
const app = express()



//Problem_1
app.post("/user", express.json(), (req, res, next) => {
    let user = req.body
    let data = ""

    let read_stream = fs.createReadStream("./users.json")


    read_stream.on("open", () => { })
    read_stream.on("ready", () => { })
    read_stream.on("data", (chunck) => { data += chunck })
    read_stream.on("end", () => {
        let old_users = JSON.parse(data)
        let check_Email = true

        for (let u of old_users) {
            if (u.email == user.email) {
                check_Email = false
            }
        }

        if (check_Email === false) {
            res.status(409).json({
                "message": "Email already exists."
            })
        } else {

            old_users.push({ ...user, id: Date.now() })
            const write_stream = fs.createWriteStream("./users.json")
            write_stream.on("open", () => { })
            write_stream.on("ready", () => { })
            write_stream.write(JSON.stringify(old_users))
            write_stream.end(() => {
                res.json({
                    "message": "User added successfully."
                })
            })
        }
    })
})

//Problem_2
app.patch("/user/:id", express.json(), (req, res, next) => {
    let user_id = Number(req.params.id)
    let update_data = req.body
    let old_file = ""
    let check_id = false

    let read_stream = fs.createReadStream("./users.json")


    read_stream.on("open", () => { })
    read_stream.on("ready", () => { })
    read_stream.on("data", (chunck) => { old_file += chunck })
    read_stream.on("end", () => {
        let old_users = JSON.parse(old_file)
        for (let u of old_users) {
            if (u.id === user_id) {
                if (update_data.name !== undefined) {
                    u.name = update_data.name
                }
                if (update_data.age !== undefined) {
                    u.age = update_data.age
                }
                if (update_data.email !== undefined) {
                    u.email = update_data.email
                }
                check_id = true
            }
        }

        if (check_id === false) {
            res.status(404).json({ "message": "User ID not found." })
        } else {

            const write_stream = fs.createWriteStream("./users.json")
            write_stream.on("open", () => { })
            write_stream.on("ready", () => { })
            write_stream.write(JSON.stringify(old_users))
            write_stream.end(() => {
                res.status(200).json({ "message": "User age updated successfully." })
            })
        }
    })


})

//Problem_3
app.delete("/user{/:id}", (req, res, next) => {
    const user_id = Number(req.params.id)
    let old_file = ""


    let read_stream = fs.createReadStream("./users.json")

    read_stream.on("open", () => { })
    read_stream.on("ready", () => { })
    read_stream.on("data", (chunck) => { old_file += chunck })
    read_stream.on("end", () => {
        let old_users = JSON.parse(old_file)
        let user_index = old_users.findIndex((u) => {
            return u.id === user_id
        })

        if (user_index < 0) {
            res.status(404).json({ "message": "User ID not found." })
        } else {
            old_users.splice(user_index, 1)

            const write_stream = fs.createWriteStream("./users.json")
            write_stream.on("open", () => { })
            write_stream.on("ready", () => { })
            write_stream.write(JSON.stringify(old_users))
            write_stream.end(() => {
                res.status(200).json({ "message": "User deleted successfully." })
            })
        }


    })
})

//Problem_4
app.get("/user/getByName", (req, res, next) => {
    const user_name = req.query.name
    let old_file = ""

    const read_stream = fs.createReadStream("./users.json")
    read_stream.on("open", () => { })
    read_stream.on("ready", () => { })
    read_stream.on("data", (chunck) => { old_file += chunck })
    read_stream.on("end", () => {
        let users = JSON.parse(old_file)
        let user = users.find((u) => {
            return u.name == user_name
        })

        if (!user) {
            res.status(404).json({
                "message": "User name not found."
            })
        } else {
            res.json(user)
        }
    })

})

//Problem_5
app.get("/user", (req, res, next) => {
    let old_file = ""

    const read_stream = fs.createReadStream("./users.json")
    read_stream.on("open", () => { })
    read_stream.on("ready", () => { })
    read_stream.on("data", (chunck) => { old_file += chunck })
    read_stream.on("end", () => {
        const users = JSON.parse(old_file)
        res.status(200).json(users)
    })

})

//Problem_6

app.get("/user/filter", (req, res, next) => {
    const min_age = Number(req.query.minAge)
    let users_correct = []

    let old_file = ""

    const read_stream = fs.createReadStream("./users.json")
    read_stream.on("open", () => { })
    read_stream.on("ready", () => { })
    read_stream.on("data", (chunck) => { old_file += chunck })
    read_stream.on("end", () => {
        const users = JSON.parse(old_file)
        for (let u of users) {
            if (u.age >= min_age) {
                users_correct.push(u)
            }
        }

        if (users_correct.length === 0) {
            res.json({
                "message": "no user found"
            })
        } else {
            res.status(200).json(users_correct)
        }

    })


})


//Problem_7

app.get("/user/:id", (req, res, next) => {

    const user_id = Number(req.params.id)
    let users = ""


    let read_stream = fs.createReadStream("./users.json")

    read_stream.on("open", () => { })
    read_stream.on("ready", () => { })
    read_stream.on("data", (chunck) => { users += chunck })
    read_stream.on("end", () => {
        let old_users = JSON.parse(users)
        let my_user = old_users.find((u) => {
            return u.id === user_id
        })

        if (!my_user) {
            res.status(404).json({
                "message": "User not found."
            })
        } else {
            res.status(200).json(my_user)
        }


    })

})







app.listen(3000, () => {
    console.log("server is runing on port 3000......");
})














