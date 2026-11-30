import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { ChevronDownIcon } from '@kivo/ui/icons/symbols';
import { Card, CardTitle, CardHeader, CardContent, CardDescription } from '@kivo/ui/primitive/card';
import {
    Collapsible,
    CollapsibleTrigger,
    CollapsibleContent,
} from '@kivo/ui/primitive/collapsible';
import {
    Field,
    FieldLabel,
    FieldGroup,
    FieldError,
    FieldDescription,
} from '@kivo/ui/primitive/field';
import {
    Select,
    SelectItem,
    SelectValue,
    SelectGroup,
    SelectTrigger,
    SelectContent,
} from '@kivo/ui/primitive/select';

import type { useDebtPlan } from '../hooks/use-debt-plan';

interface Props {
    planState: ReturnType<typeof useDebtPlan>;
}

export function PlanControls({ planState }: Props) {
    const {
        plan,
        money,
        minimum,
        required,
        budgetInput,
        planMessage,
        targetMonths,
        updateBudget,
        changeBudget,
        changeStrategy,
        setTargetMonths,
    } = planState;
    const handleBudgetChange = (event: React.ChangeEvent<HTMLInputElement>) =>
        changeBudget(event.target.value);
    const handleTargetChange = (value: string | null) => {
        if (value) setTargetMonths(Number(value));
    };
    const applyTargetBudget = () => updateBudget(required);

    return (
        <Card size='sm' variant='outline' className='xl:col-start-2 xl:row-start-1'>
            <CardHeader>
                <CardTitle>
                    <h2>Build your payoff plan</h2>
                </CardTitle>
                <CardDescription>Choose a monthly commitment you can sustain.</CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-4'>
                <FieldGroup className='gap-4'>
                    <Field data-invalid={!!planMessage || undefined}>
                        <FieldLabel htmlFor='debt-budget'>Monthly debt budget (EUR)</FieldLabel>
                        <Input
                            id='debt-budget'
                            inputMode='decimal'
                            value={budgetInput}
                            aria-describedby='debt-budget-help'
                            aria-invalid={!!planMessage || undefined}
                            onChange={handleBudgetChange}
                        />
                        <FieldDescription id='debt-budget-help'>
                            Today’s minimums: {money(minimum)} / month.
                        </FieldDescription>
                        {planMessage && <FieldError>{planMessage}</FieldError>}
                    </Field>
                    <Field>
                        <FieldLabel htmlFor='debt-strategy'>Repayment order</FieldLabel>
                        <Select
                            value={plan.strategy}
                            onValueChange={changeStrategy}
                            items={[
                                {
                                    value: 'avalanche',
                                    label: 'Highest interest first',
                                },
                                {
                                    value: 'snowball',
                                    label: 'Smallest balance first',
                                },
                            ]}
                        >
                            <SelectTrigger
                                id='debt-strategy'
                                size='sm'
                                className='w-full *:data-[slot=select-value]:wrap-anywhere *:data-[slot=select-value]:whitespace-normal'
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value='avalanche'>
                                        Highest interest first
                                    </SelectItem>
                                    <SelectItem value='snowball'>Smallest balance first</SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                        <FieldDescription>
                            {plan.strategy === 'avalanche'
                                ? 'Avalanche: minimums first, then extra toward the highest rate.'
                                : 'Snowball: minimums first, then extra toward the smallest balance.'}{' '}
                            Freed-up payments roll into the next debt.
                        </FieldDescription>
                    </Field>
                </FieldGroup>
                <Collapsible className='border-t'>
                    <CollapsibleTrigger className='group flex min-h-11 w-full items-center justify-between gap-2 text-left text-sm font-medium'>
                        Plan by payoff date
                        <ChevronDownIcon
                            aria-hidden='true'
                            className='text-muted-foreground size-4 shrink-0 group-aria-expanded:rotate-180'
                        />
                    </CollapsibleTrigger>
                    <CollapsibleContent className='flex flex-col gap-3 pb-1'>
                        <Field>
                            <FieldLabel htmlFor='debt-target'>Target payoff term</FieldLabel>
                            <Select
                                value={String(targetMonths)}
                                onValueChange={handleTargetChange}
                                items={[6, 12, 18, 24, 36, 60].map((value) => ({
                                    value: String(value),
                                    label: `Debt-free within ${value} months`,
                                }))}
                            >
                                <SelectTrigger
                                    id='debt-target'
                                    size='sm'
                                    className='w-full *:data-[slot=select-value]:wrap-anywhere *:data-[slot=select-value]:whitespace-normal'
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {[6, 12, 18, 24, 36, 60].map((value) => (
                                            <SelectItem key={value} value={String(value)}>
                                                Debt-free within {value} months
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </Field>
                        <p className='text-muted-foreground text-sm leading-6'>
                            Estimated monthly amount:{' '}
                            <span className='text-foreground font-medium tabular-nums'>
                                {money(required)}
                            </span>
                            , including today’s minimums.
                        </p>
                        <Button
                            size='sm'
                            variant='outline'
                            className='w-full whitespace-normal'
                            disabled={required > 1000000000}
                            onClick={applyTargetBudget}
                        >
                            Use this monthly amount
                        </Button>
                        {required > 1000000000 && (
                            <p className='text-muted-foreground text-sm'>
                                Choose a longer term; this amount exceeds the preview input limit.
                            </p>
                        )}
                    </CollapsibleContent>
                </Collapsible>
            </CardContent>
        </Card>
    );
}
