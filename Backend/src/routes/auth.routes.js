const { Router } = require("express")
const authController = require("../controllers/auth.controller")
const authMiddleware = require("../middlewares/auth.middleware")
const validate = require("../middlewares/validate.middleware")
const { registerSchema, loginSchema } = require("../validators/auth.validator")
const { validateIdParam } = require("../middlewares/objectId.middleware")

const authRouter = Router()

authRouter.post("/register", validate(registerSchema), authController.registerUserController)
authRouter.post("/login", validate(loginSchema), authController.loginUserController)
authRouter.get("/logout", authController.logoutUserController)
authRouter.get("/get-me", authMiddleware.authUser, authController.getMeController)
agentRouter.param("reportId", validateIdParam)
agentRouter.param("sessionId", validateIdParam)

module.exports = authRouter