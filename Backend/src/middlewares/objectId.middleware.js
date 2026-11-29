// Strict check: exactly 24 hex characters, the real ObjectId format
const isObjectId = (value) => /^[a-f\d]{24}$/i.test(value)

// Used with router.param: bad ids get a clean 404 instead of a 500 cast error
const validateIdParam = (req, res, next, value) => {
    if (!isObjectId(value)) return res.status(404).json({ message: "Not found." })
    next()
}

module.exports = { validateIdParam }