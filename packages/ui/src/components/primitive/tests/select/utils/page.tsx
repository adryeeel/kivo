import '../../../../../styles/global.css';

import { render } from 'vitest-browser-react';

import {
    Select,
    SelectItem,
    SelectGroup,
    SelectValue,
    SelectContent,
    SelectTrigger,
} from '@kivo/ui/primitive/select';

export function renderSelect(label: string) {
    return render(
        <div className='mx-auto w-[calc(100vw-2rem)]'>
            <Select defaultValue='source' items={[{ label, value: 'source' }]}>
                <SelectTrigger
                    aria-label='Income source'
                    className='w-full *:data-[slot=select-value]:wrap-anywhere *:data-[slot=select-value]:whitespace-normal'
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectGroup>
                        <SelectItem value='source'>{label}</SelectItem>
                    </SelectGroup>
                </SelectContent>
            </Select>
        </div>,
    );
}
