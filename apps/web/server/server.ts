import { Elysia } from "elysia";
import { monitors_route } from "./routes/monitors";
import { chat_route } from "./routes/chat";

export const appRouter = new Elysia({ name: "appRouter", prefix: "/api/v1" })
	.get('/', 'Eleysia is Running')
	.use(monitors_route)
	.use(chat_route);

export type AppRouter = typeof appRouter;