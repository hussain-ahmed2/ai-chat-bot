// app/api/chat/route.ts
import { ChatHistory } from "@/components/ChatForm";
import { genAI } from "@/lib/genai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
	try {
		const { history, message } = (await req.json()) as {
			history: ChatHistory[];
			message: string;
		};

		// Streaming response
		const stream = await genAI.models.generateContentStream({
			model: "gemini-3-flash-preview",
			contents: [...history, { role: "user", parts: [{ text: message }] }],
		});

		const readableStream = new ReadableStream({
			async start(controller) {
				for await (const event of stream) {
					if (event.text) {
						controller.enqueue(new TextEncoder().encode(event.text));
					}
				}
				controller.close();
			},
		});

		return new NextResponse(readableStream, {
			headers: { "Content-Type": "text/plain; charset=utf-8" },
		});
	} catch (error) {
		console.error(error);
		return NextResponse.json(
			{
				success: false,
				message: error instanceof Error ? error.message : "Something went wrong!",
			},
			{ status: 400 },
		);
	}
}
