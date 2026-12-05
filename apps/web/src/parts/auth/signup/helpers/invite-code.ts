export const previewCode = '246810';
export const codeLength = 6;

export function readInviteCode(value: string, selectionStart: number | null) {
    return {
        code: value.replace(/[^0-9]/g, '').slice(0, codeLength),
        cursor: value.slice(0, selectionStart ?? value.length).replace(/[^0-9]/g, '').length,
    };
}

export function inviteCodeError(code: string) {
    if (code.length < codeLength) return 'Enter all six digits.';
    if (code !== previewCode) return 'That invite code isn’t valid. Check it and try again.';

    return '';
}
