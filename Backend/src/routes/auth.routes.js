const { Router } = require("express")
const authController = require("../controllers/auth.controller")
const authMiddleware = require("../middlewares/auth.middleware")
const validate = require("../middlewares/validate.middleware")
const { registerSchema, loginSchema } = require("../validators/auth.validator")

const authRouter = Router()

authRouter.post("/register", validate(registerSchema), authController.registerUserController)
authRouter.post("/login", validate(loginSchema), authController.loginUserController)
authRouter.get("/logout", authController.logoutUserController)
authRouter.get("/get-me", authMiddleware.authUser, authController.getMeController)

module.exports = authRouter