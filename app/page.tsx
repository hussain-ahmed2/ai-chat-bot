import ChatForm from "@/components/ChatForm";
import Link from "next/link";

export default function HomePage() {
	return (
		<div className="h-screen flex flex-col">
			<section className="w-full flex flex-col max-w-4xl mx-auto flex-1 justify-center">
				<ChatForm />
			</section>

			<footer className="sticky bottom-0 text-right m-2">
				<p className="text-sm">
					Created by{" "}
					<Link href={"https://github.com/hussain-ahmed2"} target="_blank" className="text-sky-400 underline">
						Hussain Ahmed
					</Link>
				</p>
			</footer>
		</div>
	);
}
