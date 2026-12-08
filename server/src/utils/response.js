const ok = (res, data = null, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, message, data });

const created = (res, data = null, message = 'Created') => ok(res, data, message, 201);

const paginated = (res, items, meta, message = 'OK') =>
  res.status(200).json({ success: true, message, data: items, meta });

module.exports = { ok, created, paginated };
