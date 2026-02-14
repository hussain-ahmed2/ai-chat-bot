"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion, AnimatePresence } from "motion/react";
import { ArrowDown } from "lucide-react";
import Link from "next/link";
import { CodeBlock } from "./Code";

export type ChatHistory = {
	role: "user" | "model";
	parts: { text: string }[];
};

export default function ChatForm() {
	const [message, setMessage] = useState("");
	const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState("");
	const [isAtBottom, setIsAtBottom] = useState(true);
	const chatContainerRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		const container = chatContainerRef.current;
		if (!container) return;

		const handleScroll = () => {
			const { scrollTop, scrollHeight, clientHeight } = container;
			// consider "bottom" if within 50px of end
			setIsAtBottom(scrollTop + clientHeight >= scrollHeight - 50);
		};

		container.addEventListener("scroll", handleScroll);
		return () => container.removeEventListener("scroll", handleScroll);
	}, []);

	useEffect(() => {
		if (isAtBottom) {
			bottomRef.current?.scrollIntoView({ behavior: "smooth" });
		}
	}, [chatHistory, isLoading, isAtBottom]);

	const bottomRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		bottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [chatHistory, isLoading]);

	const surpriseOptions = [
		"How does React reconciliation work internally?",
		"How does JWT authentication actually work?",
		"How would you design a scalable chat application?",
		"What is the difference between REST and GraphQL?",
		"How does WebRTC establish peer-to-peer connections?",
		"What are common performance bottlenecks in large React apps?",
		"How does database indexing improve performance?",
		"What’s the difference between access and refresh tokens?",
		"How does load balancing work?",
		"What is XSS and how do you prevent it?",
		"How does HTTPS work under the hood?",
		"What’s the difference between SQL and NoSQL?",
		"How does hydration work in SSR frameworks?",
		"What is ACID compliance?",
		"How does Redis improve backend performance?",
		"What is connection pooling?",
		"How would you design a URL shortener?",
		"What are common security mistakes in Express apps?",
		"How does CI/CD pipeline work?",
		"What is microservices architecture?",
		"How does WebSocket differ from HTTP?",
		"What happens during React rendering?",
		"How does caching work in modern web apps?",
		"What are React Server Components?",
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

			if (!response.ok) throw new Error(response.statusText);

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
			<div className="rounded-lg overflow-hidden border relative">
				<div
					ref={chatContainerRef}
					className="flex flex-col space-y-4 max-h-125 overflow-y-auto p-2 rounded-lg bg-neutral-50"
				>
					<AnimatePresence initial={false}>
						{chatHistory.length > 0 ? (
							chatHistory.map((chat, idx) => (
								<motion.div
									key={idx}
									initial={{ opacity: 0, y: 10 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -10 }}
									transition={{ duration: 0.2 }}
									className={`max-w-[80%] p-3 rounded-2xl whitespace-pre-wrap wrap-break-words ${
										chat.role === "user"
											? "bg-sky-500 text-white ml-auto text-right" // user: right-aligned
											: "bg-white text-neutral-800 border ml-0" // AI: left-aligned
									}`}
								>
									<p className="text-xs font-semibold mb-1 opacity-70">
										{chat.role === "user" ? "You" : "AI"}
									</p>

									{chat.parts.map((part, i) => (
										<ReactMarkdown
											key={i}
											remarkPlugins={[remarkGfm]}
											components={{
												h1: ({ children }) => (
													<h1 className="text-2xl font-semibold">{children}</h1>
												),
												h2: ({ children }) => (
													<h1 className="text-xl font-semibold">{children}</h1>
												),
												h3: ({ children }) => (
													<h1 className="text-lg font-semibold">{children}</h1>
												),
												h4: ({ children }) => (
													<h1 className="text-base font-semibold">{children}</h1>
												),
												h5: ({ children }) => (
													<h1 className="text-sm font-semibold">{children}</h1>
												),
												h6: ({ children }) => (
													<h1 className="text-xs font-semibold">{children}</h1>
												),

												p: ({ children }) => (
													<p className="text-sm leading-relaxed my-0 wrap-break-words">
														{children}
													</p>
												),
												pre: ({ children }) => (
													<pre className="bg-neutral-100 p-4 rounded overflow-x-auto text-sm font-mono mb-4">
														{children}
													</pre>
												),

												code: ({ children, className, node }) => {
													const isInline =
														node?.position?.start.line === node?.position?.end.line;

													if (isInline) {
														return (
															<code
																className={`bg-neutral-100 px-1 py-0.5 rounded text-sm font-mono wrap-break-words relative z-0 ${className ?? ""}`}
															>
																{children}
															</code>
														);
													}
													return <CodeBlock className={className}>{children}</CodeBlock>;
												},

												a: ({ href, children }) => (
													<Link
														href={href ?? "#"}
														className="text-sky-500 hover:underline wrap-break-words"
														target="_blank"
														rel="noopener noreferrer"
													>
														{children}
													</Link>
												),

												blockquote: ({ children }) => (
													<blockquote className="border-l-2 border-neutral-300 pl-4 italic text-neutral-600 mb-4">
														{children}
													</blockquote>
												),
												ul: ({ children }) => (
													<ul className="list-disc list-inside text-sm pl-5">{children}</ul>
												),
												ol: ({ children }) => (
													<ol className="list-decimal list-inside text-sm pl-5">
														{children}
													</ol>
												),
												li: ({ children }) => <li className="">{children}</li>,
											}}
										>
											{part.text}
										</ReactMarkdown>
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
								<p className="text-xs font-semibold mb-1 opacity-70">AI</p>

								<div className="prose prose-sm max-w-none">Hello there! How can I help you today?</div>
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
				{!isAtBottom && (
					<button
						onClick={() => bottomRef.current?.scrollIntoView({ behavior: "smooth" })}
						className="absolute bottom-4 right-4 bg-sky-500 text-white p-2 rounded-full shadow-lg hover:bg-sky-600 transition"
					>
						<ArrowDown className="size-4" />
					</button>
				)}
			</div>
		</div>
	);
}
