import { Separator } from '@kivo/ui/primitive/separator';
import {
    Dialog,
    DialogTitle,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import { ThemeSwitch } from '@/components/theme-switch';

import type { DashboardData } from '../helpers/finance';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    data: Pick<DashboardData, 'workspace'>;
    finalFocus: () => HTMLElement | null;
}

export function DashboardSettings({ open, data, finalFocus, onOpenChange }: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent finalFocus={finalFocus}>
                <DialogHeader>
                    <DialogTitle>Settings</DialogTitle>
                    <DialogDescription>
                        Appearance and details for your current space.
                    </DialogDescription>
                </DialogHeader>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                    <span className='font-medium'>Appearance</span>
                    <ThemeSwitch />
                </div>
                <Separator />
                <dl className='flex flex-col gap-4 text-sm'>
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
