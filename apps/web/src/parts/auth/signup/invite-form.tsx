'use client';

import { cn } from '@kivo/ui/lib/utils';
import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { ArrowRightIcon } from '@kivo/ui/icons/symbols';
import {
    Field,
    FieldLabel,
    FieldError,
    FieldGroup,
    FieldDescription,
} from '@kivo/ui/primitive/field';

import { useInviteForm } from './hooks/use-invite-form';
import { codeLength, previewCode } from './helpers/invite-code';

interface Props {
    onAccepted: () => void;
}

export function InviteForm({ onAccepted }: Props) {
    const { code, input, error, submit, activeSlot, updateCode, fillPreview, updateCursor } =
        useInviteForm(onAccepted);

    return (
        <form aria-label='Verify invite code' noValidate onSubmit={submit}>
            <FieldGroup className='gap-5'>
                <Field className='gap-2.5' data-invalid={Boolean(error)}>
                    <FieldLabel htmlFor='invite-code'>Invite code</FieldLabel>
                    <div className='group relative max-w-sm'>
                        <div aria-hidden='true' className='grid grid-cols-6 gap-1.5 sm:gap-2'>
                            {Array.from({ length: codeLength }, (_, index) => (
                                <span
                                    key={index}
                                    className={cn(
                                        'bg-card grid h-13 min-w-0 place-items-center rounded-lg border font-mono text-lg tabular-nums',
                                        error ? 'border-destructive' : 'border-input',
                                        index === activeSlot &&
                                            'group-focus-within:border-ring group-focus-within:ring-ring/30 group-focus-within:ring-2',
                                    )}
                                >
                                    {code[index] ?? (
                                        <span className='text-muted-foreground/60'>·</span>
                                    )}
                                </span>
                            ))}
                        </div>
                        <Input
                            ref={input}
                            id='invite-code'
                            inputMode='numeric'
                            autoComplete='one-time-code'
                            className='absolute inset-0 h-full cursor-text opacity-0'
                            required
                            value={code}
                            aria-invalid={Boolean(error)}
                            aria-describedby={
                                error ? 'invite-code-error invite-code-hint' : 'invite-code-hint'
                            }
                            onChange={updateCode}
                            onSelect={updateCursor}
                        />
                    </div>
                    {error && <FieldError id='invite-code-error'>{error}</FieldError>}
                    <FieldDescription id='invite-code-hint'>
                        <button
                            type='button'
                            className='text-primary font-semibold underline underline-offset-4'
                            onClick={fillPreview}
                        >
                            Use{' '}
                            <span className='text-foreground font-mono font-medium tracking-wide'>
                                {previewCode}
                            </span>
                        </button>{' '}
                        to try the preview.
                    </FieldDescription>
                </Field>
                <Button type='submit' className='mt-1 min-h-12 w-full'>
                    Verify code
                    <ArrowRightIcon aria-hidden='true' data-icon='inline-end' />
                </Button>
            </FieldGroup>
        </form>
    );
}
