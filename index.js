const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
})

const users = []
const exercises = []

app.post("/api/users", (req, res) => {
  try {
    const { username } = req.body

    if (!username) {
      return res.status(400).json({ 
        error: "Path `username` is required." 
      })
    }

    const _id = Date.now().toString()
    
    const newUser = {
      username,
      _id
    }
    
    users.push(newUser)

    res.json(newUser)

  } catch (error) {
    res.status(500).json({ 
      error: "Erro interno do servidor" 
    })
  }
})

app.get("/api/users", (req, res) => {
  try {
    res.json(users)
  } catch (error) {
    res.status(500).json({ 
      error: "Erro interno do servidor" 
    })
  }
})

app.post("/api/users/:_id/exercises", (req, res) => {
  try {
    const { _id } = req.params
    const { description, duration, date } = req.body

    if (!description || !duration) {
      return res.status(400).json({ 
        error: "Path `description` and `duration` are required." 
      })
    }

    const user = users.find(u => u._id === _id)
    if (!user) {
      return res.status(404).json({ 
        error: "User not found" 
      })
    }

    const exerciseDate = date ? new Date(date) : new Date()
    
    const exercise = {
      description,
      duration: parseInt(duration),
      date: exerciseDate.toDateString()
    }

    const userExercise = {
      ...user,
      ...exercise
    }

    exercises.push({
      _id,
      ...exercise
    })

    res.json(userExercise)

  } catch (error) {
    res.status(500).json({ 
      error: "Erro interno do servidor" 
    })
  }
})

app.get("/api/users/:_id/logs", (req, res) => {
  try {
    const { _id } = req.params
    const { from, to, limit } = req.query

    const user = users.find(u => u._id === _id)
    if (!user) {
      return res.status(404).json({ 
        error: "User not found" 
      })
    }

    let userExercises = exercises.filter(ex => ex._id === _id)

    if (from) {
      const fromDate = new Date(from)
      userExercises = userExercises.filter(ex => new Date(ex.date) >= fromDate)
    }

    if (to) {
      const toDate = new Date(to)
      userExercises = userExercises.filter(ex => new Date(ex.date) <= toDate)
    }

    if (limit) {
      userExercises = userExercises.slice(0, parseInt(limit))
    }

    const log = userExercises.map(ex => ({
      description: ex.description,
      duration: ex.duration,
      date: ex.date
    }))

    const response = {
      ...user,
      count: log.length,
      log: log
    }

    res.json(response)

  } catch (error) {
    res.status(500).json({ 
      error: "Erro interno do servidor" 
    })
  }
})

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})