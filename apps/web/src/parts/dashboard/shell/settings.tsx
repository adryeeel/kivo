import { useState } from 'react';
import type { DashboardData } from '@dashboard/model';

import { ThemeSwitch } from '@kivo/ui/internal/theme';
import { SelectMenu } from '@kivo/ui/primitive/select';
import { Separator } from '@kivo/ui/primitive/separator';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    data: Pick<DashboardData, 'workspace'>;
    finalFocus: () => HTMLElement | null;
}

export function DashboardSettings({ open, data, finalFocus, onOpenChange }: Props) {
    const [language, setLanguage] = useState('en');

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent finalFocus={finalFocus} forceBackdrop>
                <DialogHeader>
                    <DialogTitle>Settings</DialogTitle>
                    <DialogDescription>
                        Appearance and details for your current space.
                    </DialogDescription>
                </DialogHeader>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                    <label htmlFor='settings-appearance' className='font-medium'>
                        Appearance
                    </label>
                    <ThemeSwitch selectId='settings-appearance' />
                </div>
                <div className='flex flex-col gap-1.5'>
                    <div className='flex flex-wrap items-center justify-between gap-3'>
                        <label htmlFor='settings-language' className='font-medium'>
                            Language
                        </label>
                        <SelectMenu
                            value={language}
                            onValueChange={(value) => {
                                if (value) setLanguage(value);
                            }}
                            items={[
                                { value: 'en', label: 'English' },
                                { value: 'pt', label: 'Português' },
                            ]}
                            trigger={{ className: 'w-36', id: 'settings-language' }}
                        />
                    </div>
                    <p className='text-muted-foreground text-xs'>
                        Preview only. The interface stays in English.
                    </p>
                </div>
                <Separator />
                <dl className='bg-muted/55 flex flex-col gap-3 rounded-xl p-4 text-sm'>
                    <div className='flex flex-wrap justify-between gap-2'>
                        <dt className='text-muted-foreground'>Space</dt>
                        <dd>
                            {data.workspace.kind === 'personal'
                                ? 'Personal · Only you'
                                : data.workspace.name}
                        </dd>
                    </div>
                    <div className='flex flex-wrap justify-between gap-2'>
                        <dt className='text-muted-foreground'>Currency</dt>
                        <dd>{data.workspace.currency}</dd>
                    </div>
                    <div className='flex flex-wrap justify-between gap-2'>
                        <dt className='text-muted-foreground'>Region</dt>
                        <dd>{data.workspace.locale}</dd>
                    </div>
                    <div className='flex flex-wrap justify-between gap-2'>
                        <dt className='text-muted-foreground'>Time zone</dt>
                        <dd>{data.workspace.timezone}</dd>
                    </div>
                </dl>
                <p className='text-muted-foreground text-sm leading-6'>
                    These regional details follow the sample workspace.
                </p>
            </DialogContent>
        </Dialog>
    );
}
