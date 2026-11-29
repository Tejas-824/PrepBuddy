// Dummy env so modules load without real keys
process.env.JWT_SECRET = "test-secret"
process.env.GOOGLE_GENAI_API_KEY = "test-key"

const request = require("supertest")
const app = require("../src/app")

describe("Health", () => {
    it("GET / returns 200", async () => {
        const res = await request(app).get("/")
        expect(res.status).toBe(200)
    })
})

describe("Auth validation", () => {
    it("rejects register with invalid email", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({ username: "tester", email: "not-an-email", password: "password123" })
        expect(res.status).toBe(400)
    })

    it("rejects register with short password", async () => {
        const res = await request(app)
            .post("/api/auth/register")
            .send({ username: "tester", email: "a@b.com", password: "123" })
        expect(res.status).toBe(400)
    })

    it("rejects login with missing password", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ email: "a@b.com" })
        expect(res.status).toBe(400)
    })
})

describe("Protected routes", () => {
    it("GET /api/auth/get-me without token returns 401", async () => {
        const res = await request(app).get("/api/auth/get-me")
        expect(res.status).toBe(401)
    })

    it("GET /api/interview without token returns 401", async () => {
        const res = await request(app).get("/api/interview/")
        expect(res.status).toBe(401)
    })
})