import request from "supertest";
import app from "../src/app.js";
import User from "../src/models/user.js";
import { userOneId, userOne, setupDatabase } from "./fixtures/db.js";

beforeEach(setupDatabase);

// afterEach(() => {
//
// })

test("Should sign up a new user", async () => {
    var response = await request(app)
        .post("/users")
        .send({
            name: "Test User",
            email: "Test@example.com",
            password: "TestPass",
        })
        .expect(201);

    // Assert that the database was changed correctly
    var user = await User.findById(response.body.user._id);
    expect(user).not.toBeNull();

    // Assertions about the response
    expect(response.body).toMatchObject({
        user: {
            name: "Test User",
            email: "test@example.com",
        },
        token: user.tokens[0].token,
    });
    expect(user.password).not.toBe("TestPass");
});

test("Should not signup user with invalid name/email/password", async () => {
    await request(app)
        .post("/users")
        .send({
            name: "",
            email: "invalidemail",
            password: "short",
        })
        .expect(400);
});

test("Should login existing user", async () => {
    var response = await request(app)
        .post("/users/login")
        .send({
            email: userOne.email,
            password: userOne.password,
        })
        .expect(200);

    var user = await User.findById(response.body.user._id);
    expect(response.body.token).toBe(user.tokens[1].token);
});

test("Should not login non existing user", async () => {
    await request(app)
        .post("/users/login")
        .send({
            email: userOne.email,
            password: "wrongpassword",
        })
        .expect(400);
});

test("Should get profile for user", async () => {
    await request(app)
        .get("/users/me")
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(200);
});

test("Should not get profile for unauthenticated user", async () => {
    await request(app).get("/users/me").send().expect(401);
});

test("Should logout user", async () => {
    await request(app)
        .post("/users/logout")
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(200);
});

test("Should not logout unauthenticated user", async () => {
    await request(app).post("/users/logout").send().expect(401);
});

test("Should delete account for user", async () => {
    var response = await request(app)
        .delete("/users/me")
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(200);

    var user = await User.findById(response.body._id);
    expect(user).toBeNull();
});

test("Should not delete account for unauthenticated user", async () => {
    await request(app).delete("/users/me").send().expect(401);
});

test("Should upload avatar image", async () => {
    await request(app)
        .post("/users/me/avatar")
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .attach("avatar", "tests/fixtures/profile-pic.jpg")
        .expect(200);

    var user = await User.findById(userOneId);
    expect(user.avatar).toEqual(expect.any(Buffer));
});

test("Should update valid user fields", async () => {
    await request(app)
        .patch("/users/me")
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .send({
            name: "Updated Name",
        })
        .expect(200);

    var user = await User.findById(userOneId);
    expect(user.name).toBe("Updated Name");
});

test("Should not update invalid user fields", async () => {
    await request(app)
        .patch("/users/me")
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .send({
            location: "New York",
        })
        .expect(400);
});

test("Should not update user if unauthenticated", async () => {
    await request(app)
        .patch("/users/me")
        .send({
            name: "Updated Name",
        })
        .expect(401);
});

test("Should not update user with invalid name/email/password", async () => {
    await request(app)
        .patch("/users/me")
        .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
        .send({
            email: "invalidemail",
        })
        .expect(500);
});
