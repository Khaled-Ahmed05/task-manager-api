import request from "supertest";
import app from "../src/app.js";
import Task from "../src/models/task.js";
import {
    userOneId,
    userOne,
    setupDatabase,
    userTwoId,
    userTwo,
    taskOne,
    taskTwo,
    taskThree,
} from "./fixtures/db.js";

beforeEach(setupDatabase);

test("Should create task for user", async () => {
    var response = await request(app)
        .post("/tasks")
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .send({
            description: "From my test",
        })
        .expect(201);

    var task = await Task.findById(response.body._id);
    expect(task).not.toBeNull();
    expect(task.completed).toEqual(false);
});

test("Should get all tasks for user one", async () => {
    var response = await request(app)
        .get("/tasks")
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(200);

    expect(response.body.length).toEqual(2);
});

test("Should not delete task of other user", async () => {
    await request(app)
        .delete(`/tasks/${taskThree._id}`)
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(404);

    var task = await Task.findById(taskThree._id);
    expect(task).not.toBeNull();
});

test("Should not create task with invalid description/completed", async () => {
    await request(app)
        .post("/tasks")
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .send({
            description: "",
            completed: "notaboolean",
        })
        .expect(400);
});

test("Should not update task with invalid description/completed", async () => {
    await request(app)
        .patch(`/tasks/${taskOne._id}`)
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .send({
            description: "",
            completed: "notaboolean",
        })
        .expect(500);
});

test('should delete user task', async () => {
    await request(app)
        .delete(`/tasks/${taskOne._id}`)
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(200)
    
    var task = await Task.findById(taskOne._id)
    expect(task).toBeNull()
});

test('should not delete task if unauthenticated', async () => {
    await request(app)
        .delete(`/tasks/${taskOne._id}`)
        .send()
        .expect(401)
});

test('should not update other users task', async () => {
    await request(app)
        .patch(`/tasks/${taskThree._id}`)
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send({
            description: 'Trying to update other users task'
        })
        .expect(404)
});

test('should fetch user task by id', async () => {
    var response = await request(app)
        .get(`/tasks/${taskOne._id}`)
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(200)

    expect(response.body.description).toBe(taskOne.description)
});

test('should not fetch user task by id if unauthenticated', async () => {
    await request(app)
        .get(`/tasks/${taskOne._id}`)
        .send()
        .expect(401)
});

test('should not fetch other users task by id', async () => {
    await request(app)
        .get(`/tasks/${taskThree._id}`)
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(404)
});

test('should update user task', async () => {
    var response = await request(app)
        .patch(`/tasks/${taskTwo._id}`)
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send({
            description: 'Updated task description',
            completed: false
        })
        .expect(200)    

    expect(response.body.description).toBe('Updated task description')
    expect(response.body.completed).toBe(false)
});

test('should not update user task if unauthenticated', async () => {
    await request(app)
        .patch(`/tasks/${taskTwo._id}`)
        .send({
            description: 'Updated task description',
            completed: false
        })
        .expect(401)    
});

test('should fetch only completed tasks for user', async () => {
    var response = await request(app)
        .get('/tasks?completed=true')
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(200)

    expect(response.body.length).toBe(1)
    expect(response.body[0].completed).toBe(true)
});

test('should fetch only incomplete tasks for user', async () => {
    var response = await request(app)
        .get('/tasks?completed=false')
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(200)

    expect(response.body.length).toBe(1)
    expect(response.body[0].completed).toBe(false)
});

test('should sort tasks by description/completed/createdAt/updatedAt', async () => {
    var response = await request(app)
        .get('/tasks?sortBy=description:desc')
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(200)

    expect(response.body[0].description).toBe('Second task')
    expect(response.body[1].description).toBe('First task')
});

test('should fetch page of tasks', async () => {
    var response = await request(app)
        .get('/tasks?limit=1&skip=1')
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(200)

    expect(response.body.length).toBe(1)
    expect(response.body[0].description).toBe('Second task')
});