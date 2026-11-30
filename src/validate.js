function isText(value, min = 2, max = 100) {
  return (
    typeof value === "string" &&
    value.trim().length >= min &&
    value.trim().length <= max
  );
}

function validateInternship(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { errors: ["Request body must be a JSON object"] };
  }

  const errors = [];
  if (!isText(body.title, 3)) errors.push("title is required (3-100 characters)");
  if (!isText(body.company)) errors.push("company is required (2-100 characters)");
  if (!isText(body.domain)) errors.push("domain is required (2-100 characters)");
  if (!isText(body.location)) errors.push("location is required (2-100 characters)");
  if (
    !Number.isInteger(body.duration_months) ||
    body.duration_months < 1 ||
    body.duration_months > 12
  ) {
    errors.push("duration_months must be an integer between 1 and 12");
  }
  if (
    !Array.isArray(body.skills) ||
    body.skills.length < 1 ||
    body.skills.length > 10 ||
    !body.skills.every((skill) => isText(skill, 1, 30))
  ) {
    errors.push(
      "skills must be an array of 1 to 10 non-empty strings (max 30 characters each)"
    );
  }

  if (errors.length > 0) return { errors };

  return {
    errors: [],
    value: {
      title: body.title.trim(),
      company: body.company.trim(),
      domain: body.domain.trim(),
      location: body.location.trim(),
      duration_months: body.duration_months,
      skills: body.skills.map((skill) => skill.trim()),
    },
  };
}

function parsePagination(query) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 10);
  const errors = [];
  if (!Number.isInteger(page) || page < 1) {
    errors.push("page must be a positive integer");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    errors.push("limit must be an integer between 1 and 50");
  }
  return { page, limit, errors };
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

module.exports = { validateInternship, parsePagination, parseId };
