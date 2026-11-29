// Validates req.body against a zod schema before the controller runs
const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: result.error.issues[0].message
        })
    }
    req.body = result.data
    next()
}

module.exports = validate