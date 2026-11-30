const express = require("express");
const repository = require("./repository");
const {
  validateInternship,
  parsePagination,
  parseId,
} = require("./validate");

const router = express.Router();

function sendError(res, status, code, message, details) {
  const error = { code, message };
  if (details) error.details = details;
  return res.status(status).json({ error });
}

router.get("/", (req, res) => {
  const { page, limit, errors } = parsePagination(req.query);
  if (errors.length > 0) {
    return sendError(res, 400, "VALIDATION_ERROR", "Invalid query parameters", errors);
  }

  const domain = typeof req.query.domain === "string" ? req.query.domain.trim() : "";
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

  const { data, total } = repository.list({ page, limit, domain, search });
  res.json({
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

router.get("/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return sendError(res, 400, "INVALID_ID", "id must be a positive integer");
  }
  const internship = repository.getById(id);
  if (!internship) {
    return sendError(res, 404, "NOT_FOUND", `Internship ${id} not found`);
  }
  res.json({ data: internship });
});

router.post("/", (req, res) => {
  const { errors, value } = validateInternship(req.body);
  if (errors.length > 0) {
    return sendError(res, 400, "VALIDATION_ERROR", "Invalid internship data", errors);
  }
  const created = repository.create(value);
  res
    .status(201)
    .location(`/api/internships/${created.id}`)
    .json({ data: created });
});

router.put("/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return sendError(res, 400, "INVALID_ID", "id must be a positive integer");
  }
  const { errors, value } = validateInternship(req.body);
  if (errors.length > 0) {
    return sendError(res, 400, "VALIDATION_ERROR", "Invalid internship data", errors);
  }
  const updated = repository.update(id, value);
  if (!updated) {
    return sendError(res, 404, "NOT_FOUND", `Internship ${id} not found`);
  }
  res.json({ data: updated });
});

router.delete("/:id", (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return sendError(res, 400, "INVALID_ID", "id must be a positive integer");
  }
  if (!repository.remove(id)) {
    return sendError(res, 404, "NOT_FOUND", `Internship ${id} not found`);
  }
  res.status(204).send();
});

module.exports = router;
