const db = require("./db");

function toApi(row) {
  return { ...row, skills: JSON.parse(row.skills) };
}

function list({ page, limit, domain, search }) {
  const filters = [];
  const params = [];

  if (domain) {
    filters.push("LOWER(domain) = LOWER(?)");
    params.push(domain);
  }
  if (search) {
    filters.push(
      "(LOWER(title) LIKE ? OR LOWER(company) LIKE ? OR LOWER(skills) LIKE ?)"
    );
    const term = `%${search.toLowerCase()}%`;
    params.push(term, term, term);
  }

  const where = filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";

  const { total } = db
    .prepare(`SELECT COUNT(*) AS total FROM internships ${where}`)
    .get(...params);

  const rows = db
    .prepare(`SELECT * FROM internships ${where} ORDER BY id LIMIT ? OFFSET ?`)
    .all(...params, limit, (page - 1) * limit);

  return { data: rows.map(toApi), total };
}

function getById(id) {
  const row = db.prepare("SELECT * FROM internships WHERE id = ?").get(id);
  return row ? toApi(row) : null;
}

function create(item) {
  const result = db
    .prepare(
      "INSERT INTO internships (title, company, domain, location, duration_months, skills) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(
      item.title,
      item.company,
      item.domain,
      item.location,
      item.duration_months,
      JSON.stringify(item.skills)
    );
  return getById(Number(result.lastInsertRowid));
}

function update(id, item) {
  const result = db
    .prepare(
      "UPDATE internships SET title = ?, company = ?, domain = ?, location = ?, duration_months = ?, skills = ? WHERE id = ?"
    )
    .run(
      item.title,
      item.company,
      item.domain,
      item.location,
      item.duration_months,
      JSON.stringify(item.skills),
      id
    );
  return result.changes === 0 ? null : getById(id);
}

function remove(id) {
  return db.prepare("DELETE FROM internships WHERE id = ?").run(id).changes > 0;
}

module.exports = { list, getById, create, update, remove };
