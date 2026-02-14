import ChatForm from "@/components/ChatForm";

export default function HomePage() {
	return (
		<div className="min-h-screen flex flex-col items-center justify-center">
			<section className="w-full flex flex-col max-w-4xl">
				<ChatForm />
			</section>
		</div>
	);
}
