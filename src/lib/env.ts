function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}`);
  }

  return value;
}

export const env = {
  get DATABASE_URL() {
    return required("DATABASE_URL");
  },
  get REDIS_URL() {
    return required("REDIS_URL");
  },
  get APP_SECRET() {
    const value = required("APP_SECRET");

    if (value.length < 16) {
      throw new Error("APP_SECRET debe tener al menos 16 caracteres");
    }

    return value;
  },
};
