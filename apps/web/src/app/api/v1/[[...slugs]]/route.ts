import { appRouter } from "~/server";

// Export the Elysia app instance for Eden Treaty type inference
export const app = appRouter;

export const GET = appRouter.handle;
export const POST = appRouter.handle;
export const PUT = appRouter.handle;
export const DELETE = appRouter.handle;
export const PATCH = appRouter.handle;


