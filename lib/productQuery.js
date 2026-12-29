export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildProductFilter({ search = "", category = "" } = {}) {
  const filter = {};
  const trimmedSearch = search.trim();
  const trimmedCategory = category.trim();

  if (trimmedSearch) {
    filter.name = {
      $regex: escapeRegex(trimmedSearch),
      $options: "i",
    };
  }

  if (trimmedCategory) {
    filter.category = {
      $regex: `^${escapeRegex(trimmedCategory)}$`,
      $options: "i",
    };
  }

  return filter;
}

export function buildProductSort(sort = "") {
  if (sort === "asc") {
    return { price: 1, _id: 1 };
  }
  if (sort === "desc") {
    return { price: -1, _id: -1 };
  }
  return { createdAt: -1, _id: -1 };
}

export function pickProductFields(body) {
  const data = {};

  if (typeof body.name === "string") data.name = body.name.trim();
  if (typeof body.price === "number" && Number.isFinite(body.price)) {
    data.price = body.price;
  }
  if (typeof body.category === "string") data.category = body.category.trim();
  if (typeof body.description === "string") {
    data.description = body.description.trim();
  }
  if (typeof body.image === "string") data.image = body.image.trim();
  if (typeof body.stock === "number" && Number.isFinite(body.stock)) {
    data.stock = Math.floor(body.stock);
  }

  return data;
}
