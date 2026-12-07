import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

type Theme = 'light' | 'dark' | 'system';

function apply(theme: Theme) {
	const dark =
		theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
	document.documentElement.classList.toggle('dark', dark);
}

/** Light / dark / system. The choice is kept in localStorage; "system" follows the OS setting live. */
export function ThemeToggle() {
	const [theme, setTheme] = useState<Theme>('system');

	useEffect(() => {
		const saved = localStorage.getItem('theme');
		if (saved === 'light' || saved === 'dark' || saved === 'system') setTheme(saved);
	}, []);

	useEffect(() => {
		apply(theme);
		if (theme !== 'system') return;
		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const onChange = () => apply('system');
		media.addEventListener('change', onChange);
		return () => media.removeEventListener('change', onChange);
	}, [theme]);

	const choose = (value: string) => {
		if (value !== 'light' && value !== 'dark' && value !== 'system') return; // ignore deselect
		localStorage.setItem('theme', value);
		setTheme(value);
	};

	const items = [
		{ value: 'light', label: 'Light theme', Icon: Sun },
		{ value: 'dark', label: 'Dark theme', Icon: Moon },
		{ value: 'system', label: 'System theme', Icon: Monitor },
	] as const;

	return (
		<ToggleGroup
			type="single"
			value={theme}
			onValueChange={choose}
			aria-label="Theme"
			className="rounded-full border p-0.5"
		>
			{items.map(({ value, label, Icon }) => (
				<ToggleGroupItem
					key={value}
					value={value}
					aria-label={label}
					title={label}
					className="size-7 rounded-full! text-muted-foreground max-[400px]:size-6 sm:size-8 data-[state=on]:bg-muted data-[state=on]:text-foreground"
				>
					<Icon className="size-4 max-[400px]:size-3.5" />
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}
