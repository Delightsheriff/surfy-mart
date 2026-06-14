if (!process.env.USER_SERVICE_URL || !process.env.PRODUCT_SERVICE_URL) {
  throw new Error("USER_SERVICE_URL and PRODUCT_SERVICE_URL must be set");
}

export const services = {
  user:    process.env.USER_SERVICE_URL,
  product: process.env.PRODUCT_SERVICE_URL,
} as const;
