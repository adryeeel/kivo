import { SunIcon } from '@kivo/ui/icons/symbols';
import { Progress, ProgressLabel, ProgressValue } from '@kivo/ui/primitive/progress';
import { Avatar, AvatarGroup, AvatarImage, AvatarFallback } from '@kivo/ui/primitive/avatar';

import styles from './auth-preview.module.css';

export function AuthPreview() {
    return (
        <aside
            aria-labelledby="auth-preview-title"
            className={`${styles.panel} relative m-4 ml-0 hidden min-w-0 flex-col justify-between gap-32 overflow-hidden rounded-3xl p-10 text-white lg:flex xl:p-14`}
        >
            <div className="relative max-w-[30rem] space-y-4">
                <h2
                    id="auth-preview-title"
                    className="font-heading text-5xl leading-[1.03] font-semibold tracking-[-0.055em] text-balance xl:text-6xl"
                >
                    Make room for shared goals.
                </h2>
                <p className="max-w-xs text-base leading-relaxed text-white/85">
                    Share everyday costs and save for what you want to do together.
                </p>
            </div>
            <div className="relative w-full max-w-[23rem] rounded-2xl border border-white/25 bg-[#102e24]/90 p-5 text-white shadow-xl backdrop-blur-md">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/15 bg-white/10 text-[#c8e8d2]">
                            <SunIcon aria-hidden="true" className="size-4.5" />
                        </span>
                        <div>
                            <p className="text-sm font-semibold">A summer together</p>
                            <p className="text-xs leading-5 text-white/75">Sample savings goal</p>
                        </div>
                    </div>
                    <AvatarGroup className="*-data-[slot=avatar]:ring-[#102e24]">
                        <Avatar size="sm">
                            <AvatarImage src="/avatars/ana.webp" alt="Ana" />
                            <AvatarFallback>A</AvatarFallback>
                        </Avatar>
                        <Avatar size="sm">
                            <AvatarImage src="/avatars/alex.webp" alt="Alex" />
                            <AvatarFallback>A</AvatarFallback>
                        </Avatar>
                    </AvatarGroup>
                </div>
                <Progress
                    value={740}
                    max={2400}
                    aria-label="Summer goal"
                    aria-valuetext="740 euros saved toward 2,400 euros"
                    className="[&_[data-slot=progress-indicator]]:bg-[#bde2c7] [&_[data-slot=progress-track]]:h-1.5 [&_[data-slot=progress-track]]:bg-white/20"
                >
                    <ProgressLabel>€740 of €2,400 saved</ProgressLabel>
                    <ProgressValue className="text-white/75" />
                </Progress>
            </div>
        </aside>
    );
}
