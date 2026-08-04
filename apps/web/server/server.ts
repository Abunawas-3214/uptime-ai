import { Elysia } from "elysia";
import { monitors_route } from "./routes/monitors";

export const appRouter = new Elysia({ name: "appRouter", prefix: "/api/v1" })
	.get('/', 'Eleysia is Running')
	.use(monitors_route)


export type AppRouter = typeof appRouter