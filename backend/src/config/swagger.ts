import swaggerJsdoc from "swagger-jsdoc";
import { env } from "./env";

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: `${env.APP_NAME} — API`,
      version: "1.0.0",
      description: "API do site institucional e sistema interno da Parachoque e Cia.",
    },
    servers: [{ url: env.BASE_URL }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
  },
  apis: ["./src/modules/**/routes.ts"],
});
