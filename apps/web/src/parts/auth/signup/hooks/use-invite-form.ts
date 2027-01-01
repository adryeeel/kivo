import { useRef, useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';

import { codeLength, previewCode, readInviteCode, inviteCodeError } from '../helpers/invite-code';

export function useInviteForm(onAccepted: () => void) {
    const input = useRef<HTMLInputElement>(null);
    const [code, setCode] = useState('');
    const [cursor, setCursor] = useState(0);
    const [error, setError] = useState('');

    const updateCode = (event: ChangeEvent<HTMLInputElement>) => {
        const { value, selectionStart } = event.currentTarget;
        const next = readInviteCode(value, selectionStart);

        setCode(next.code);
        setCursor(next.cursor);
        setError('');
    };

    const fillPreview = () => {
        setCode(previewCode);
        setError('');
        setCursor(codeLength);
        input.current?.focus();
    };

    const updateCursor = () => setCursor(input.current?.selectionStart ?? 0);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const message = inviteCodeError(code);
        if (!message) {
            onAccepted();
            return;
        }

        setError(message);
        input.current?.focus();
    };

    return {
        code,
        input,
        error,
        submit,
        updateCode,
        fillPreview,
        updateCursor,
        activeSlot: Math.min(cursor, codeLength - 1),
    };
}
