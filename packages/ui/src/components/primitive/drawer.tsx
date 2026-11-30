'use client';

import { cn } from 'cn';
import { XIcon } from 'lucide-react';
import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer';

import { Button } from '@kivo/ui/primitive/button';

const Drawer = DrawerPrimitive.Root;
const DrawerTitle = DrawerPrimitive.Title;
const DrawerDescription = DrawerPrimitive.Description;

function DrawerContent({ children, className, ...props }: DrawerPrimitive.Popup.Props) {
    return (
        <DrawerPrimitive.Portal>
            <DrawerPrimitive.Backdrop className='fixed inset-0 z-50 bg-black/30 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none' />
            <DrawerPrimitive.Viewport className='fixed inset-0 z-50 flex items-end justify-center'>
                <DrawerPrimitive.Popup
                    data-slot='drawer-content'
                    className={cn(
                        'bg-popover text-popover-foreground relative flex max-h-[90dvh] w-full translate-y-[var(--drawer-swipe-movement-y)] flex-col rounded-t-xl border-t text-sm shadow-xl transition-transform duration-200 outline-none data-ending-style:translate-y-full data-starting-style:translate-y-full data-swiping:transition-none motion-reduce:transition-none',
                        className,
                    )}
                    {...props}
                >
                    <div
                        className='flex shrink-0 touch-none justify-center py-3'
                        aria-hidden='true'
                    >
                        <span className='bg-muted-foreground/30 h-1 w-10 rounded-full' />
                    </div>
                    <DrawerPrimitive.Content className='flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]'>
                        {children}
                    </DrawerPrimitive.Content>
                    <DrawerPrimitive.Close
                        render={
                            <Button
                                variant='ghost'
                                className='absolute top-3 right-3 size-11'
                                size='icon-sm'
                            />
                        }
                    >
                        <XIcon aria-hidden='true' />
                        <span className='sr-only'>Close</span>
                    </DrawerPrimitive.Close>
                </DrawerPrimitive.Popup>
            </DrawerPrimitive.Viewport>
        </DrawerPrimitive.Portal>
    );
}

export { Drawer, DrawerTitle, DrawerContent, DrawerDescription };
