import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CodeBlock({ children, className }: { children: React.ReactNode; className?: string }) {
	const text = String(children).replace(/\n$/, "");
	const [copied, setCopied] = useState(false);

	const handleCopy = async () => {
		await navigator.clipboard.writeText(text);
		setCopied(true);
		setTimeout(() => setCopied(false), 1500);
	};

	return (
		<div className="relative group">
			<button
				onClick={handleCopy}
				className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 transition 
        bg-neutral-300 backdrop-blur p-1.5 rounded-md text-xs z-10"
			>
				{copied ? <Check size={14} /> : <Copy size={14} />}
			</button>

			<code
				className={`bg-neutral-100 px-1 py-0.5 rounded text-sm font-mono wrap-break-words relative z-0 ${className ?? ""}`}
			>
				{children}
			</code>
		</div>
	);
}
