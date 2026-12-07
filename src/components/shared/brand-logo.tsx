import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
	variant?: "masthead" | "compact" | "footer";
	href?: string;
	// showTagline?: boolean;
	className?: string;
}

export function BrandLogo({
	variant = "compact",
	href = "/",
	// showTagline = false,
	className,
}: BrandLogoProps) {
	const isMasthead = variant === "masthead";
	const isFooter = variant === "footer";

	const content = (
		<span className={cn("inline-flex flex-col items-start leading-none", className)}>
			<Image src="/logos/simapari-logo.png" alt="Simapari — सिमापारि.कम" width={257} height={205} priority={isMasthead} className={cn("w-auto object-contain", isMasthead ? "h-12 sm:h-14" : isFooter ? "h-12" : "h-10")} />
			{/* {showTagline && (
        <span className="mt-1 text-[0.625rem] font-medium uppercase tracking-[0.16em] text-ink-muted">
          Independent Digital Newspaper
        </span>
      )} */}
		</span>
	);

	if (!href) {
		return content;
	}

	return (
		<Link href={href} aria-label="Simapari Home" className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
			{content}
		</Link>
	);
}
