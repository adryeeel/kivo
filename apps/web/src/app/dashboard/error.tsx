'use client';

import { Button } from '@kivo/ui/primitive/button';

export default function Error({ reset }: { reset: () => void }) {
    return (
        <div className='flex flex-col items-start gap-3 p-4'>
            <p role='alert'>The dashboard could not load.</p>
            <Button onClick={reset}>Try again</Button>
        </div>
    );
}
