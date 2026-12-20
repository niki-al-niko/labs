// Превращает строку из адреса в целое положительное число; если нельзя, возвращает null
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

module.exports = { parseId };