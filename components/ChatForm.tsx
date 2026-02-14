"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion, AnimatePresence } from "motion/react";

export type ChatHistory = {
	role: "user" | "model";
	parts: { text: string }[];
};

export default function ChatForm() {
	const [message, setMessage] = useState("");
	const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState("");

	const bottomRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		bottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [chatHistory, isLoading]);

	const surpriseOptions = [
		"Who won the latest Nobel Peace Prize?",
		"Where does pizza come from?",
		"How do you make a BLT sandwich?",
	];

	const surprise = () => {
		const value = surpriseOptions[Math.floor(Math.random() * surpriseOptions.length)];
		setMessage(value);
	};

	const handleSend = async () => {
		if (!message.trim()) return;
		setError("");
		setIsLoading(true);

		const userMessage: ChatHistory = { role: "user", parts: [{ text: message }] };
		setChatHistory((prev) => [...prev, userMessage]);
		setMessage("");

		try {
			const response = await fetch("/api/chat", {
				method: "POST",
				body: JSON.stringify({ history: [...chatHistory, userMessage], message }),
			});

			if (!response.body) throw new Error("No response body!");

			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let modelText = "";

			setChatHistory((prev) => [...prev, { role: "model", parts: [{ text: "" }] }]);

			while (true) {
				const { done, value } = await reader.read();
				if (done) break;

				modelText += decoder.decode(value, { stream: true });

				setChatHistory((prev) => {
					const newPrev = [...prev];
					const last = newPrev[newPrev.length - 1];
					if (last.role === "model") {
						last.parts[0].text = modelText;
					}
					return newPrev;
				});
			}
		} catch (err) {
			console.error(err);
			setError(err instanceof Error ? err.message : "Something went wrong!");
		}

		setIsLoading(false);
	};

	const clear = () => {
		setChatHistory([]);
		setMessage("");
		setError("");
	};

	return (
		<div className="p-4 space-y-4">
			{/* Header */}
			<div className="flex items-center gap-4">
				<p className="font-medium">What do you want to know?</p>
				<button
					className="bg-neutral-200 rounded-md px-3 py-1 text-sm hover:bg-neutral-300 transition"
					onClick={surprise}
					disabled={!!chatHistory.length}
				>
					Surprise me
				</button>
			</div>

			{/* Input */}
			<div className="flex border rounded-lg overflow-hidden">
				<input
					type="text"
					className="flex-1 p-3 outline-none"
					placeholder="Ask something..."
					value={message}
					onChange={(e) => setMessage(e.target.value)}
					onKeyDown={(e) => e.key === "Enter" && handleSend()}
				/>
				{!error ? (
					<button
						className="bg-sky-500 text-white px-4 hover:bg-sky-600 transition"
						onClick={handleSend}
						disabled={isLoading}
					>
						Ask
					</button>
				) : (
					<button className="bg-yellow-500 text-white px-4 hover:bg-yellow-600 transition" onClick={clear}>
						Clear
					</button>
				)}
			</div>

			{error && <p className="text-red-500 text-sm">{error}</p>}

			{/* Chat Window */}
			<div className="rounded-lg overflow-hidden border">
				<div className="flex flex-col space-y-4 max-h-125 overflow-y-auto p-2 rounded-lg bg-neutral-50">
					<AnimatePresence initial={false}>
						{chatHistory.length > 0 ? (
							chatHistory.map((chat, idx) => (
								<motion.div
									key={idx}
									initial={{ opacity: 0, y: 10 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -10 }}
									transition={{ duration: 0.2 }}
									className={`max-w-[80%] firefox-scrollbar p-3 rounded-2xl whitespace-pre-wrap wrap-break-word ${
										chat.role === "user" ? "bg-sky-500 text-white ml-auto" : "bg-white border"
									}`}
								>
									<p className="text-xs font-semibold mb-1 opacity-70">
										{chat.role === "user" ? "You" : "AI"}
									</p>
									{chat.parts.map((part, i) => (
										<div key={i} className="prose prose-sm max-w-none">
											<ReactMarkdown remarkPlugins={[remarkGfm]}>{part.text}</ReactMarkdown>
										</div>
									))}
								</motion.div>
							))
						) : (
							<motion.div
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								exit={{ opacity: 0 }}
								className="bg-white border px-4 py-2 rounded-2xl w-fit"
							>
								Hello, how can I help you?
							</motion.div>
						)}
					</AnimatePresence>

					{/* Typing Indicator */}
					{isLoading && (
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							className="bg-white border px-4 py-2 rounded-2xl w-fit animate-pulse"
						>
							AI is typing...
						</motion.div>
					)}

					<div ref={bottomRef} />
				</div>
			</div>
		</div>
	);
}
