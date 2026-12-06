import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export interface PostRow {
	href: string;
	title: string;
	description: string;
	topic: string;
	date: string;
	minutes: number;
	result: string;
}

/** The post list on Writing: one full-width row per post, filtered by topic tabs. */
export function PostList({ posts, topics }: { posts: PostRow[]; topics: string[] }) {
	const [topic, setTopic] = useState('All');
	const shown = topic === 'All' ? posts : posts.filter((p) => p.topic === topic);

	return (
		<div>
			{topics.length > 1 && (
				<Tabs value={topic} onValueChange={setTopic} className="mb-6">
					<TabsList>
						{['All', ...topics].map((t) => (
							<TabsTrigger key={t} value={t} className="px-3.5">
								{t}
							</TabsTrigger>
						))}
					</TabsList>
				</Tabs>
			)}
			<ul className="max-w-[760px] border-t">
				{shown.map((p) => (
					<li key={p.href} className="border-b">
						<a href={p.href} className="group flex flex-col gap-2 py-7">
							<div className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
								<Badge variant="secondary">{p.topic}</Badge>
								<span>{p.date}</span>
								<span>·</span>
								<span>{p.minutes} min</span>
							</div>
							<h2 className="text-[22px] leading-snug font-semibold tracking-tight underline-offset-[5px] group-hover:underline">
								{p.title}
							</h2>
							<p className="max-w-[680px] text-muted-foreground">{p.description}</p>
							<div className="mt-1 flex items-center gap-4">
								<span className="rounded-md border px-2 py-0.5 font-mono text-[13px] text-soft">{p.result}</span>
								<span className="text-sm font-medium">Read →</span>
							</div>
						</a>
					</li>
				))}
			</ul>
		</div>
	);
}
