'use client';

import { useRef, useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';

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

const previewCode = '246810';
const codeLength = 6;

interface Props {
    onAccepted: () => void;
}

export function InviteForm({ onAccepted }: Props) {
    const input = useRef<HTMLInputElement>(null);
    const [code, setCode] = useState('');
    const [cursor, setCursor] = useState(0);
    const [error, setError] = useState('');

    const updateCode = (event: ChangeEvent<HTMLInputElement>) => {
        const { value, selectionStart } = event.currentTarget;
        setCode(value.replace(/[^0-9]/g, '').slice(0, codeLength));
        setCursor(value.slice(0, selectionStart ?? value.length).replace(/[^0-9]/g, '').length);
        setError('');
    };

    const updateCursor = () => setCursor(input.current?.selectionStart ?? 0);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (code === previewCode) {
            onAccepted();
            return;
        }

        setError(
            code.length < codeLength
                ? 'Enter all six digits.'
                : 'That invite code isn’t valid. Check it and try again.',
        );
        input.current?.focus();
    };

    return (
        <form aria-label="Verify invite code" noValidate onSubmit={submit}>
            <FieldGroup className="gap-5">
                <Field className="gap-2.5" data-invalid={Boolean(error)}>
                    <FieldLabel htmlFor="invite-code">Invite code</FieldLabel>
                    <div className="group relative max-w-sm">
                        <div aria-hidden="true" className="grid grid-cols-6 gap-1.5 sm:gap-2">
                            {Array.from({ length: codeLength }, (_, index) => (
                                <span
                                    key={index}
                                    className={cn(
                                        'bg-card grid h-13 min-w-0 place-items-center rounded-lg border font-mono text-lg tabular-nums',
                                        error ? 'border-destructive' : 'border-input',
                                        index === Math.min(cursor, codeLength - 1) &&
                                            'group-focus-within:border-ring group-focus-within:ring-ring/30 group-focus-within:ring-2',
                                    )}
                                >
                                    {code[index] ?? (
                                        <span className="text-muted-foreground/60">·</span>
                                    )}
                                </span>
                            ))}
                        </div>
                        <Input
                            ref={input}
                            id="invite-code"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            className="absolute inset-0 h-full cursor-text opacity-0"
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
                    {error && <FieldError id="invite-code-error">{error}</FieldError>}
                    <FieldDescription id="invite-code-hint">
                        Use{' '}
                        <span className="text-foreground font-mono font-medium tracking-wide">
                            {previewCode}
                        </span>{' '}
                        to try the preview.
                    </FieldDescription>
                </Field>
                <Button type="submit" className="mt-1 min-h-12 w-full">
                    Verify code
                    <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
                </Button>
            </FieldGroup>
        </form>
    );
}
