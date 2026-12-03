import { AmountField } from '@dashboard/components/amount-field';
import type { useDebtPlan } from '@dashboard/debts/hooks/use-debt-plan';

import { Button } from '@kivo/ui/primitive/button';
import { SelectMenu } from '@kivo/ui/primitive/select';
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

interface Props {
    currency: string;
    planState: ReturnType<typeof useDebtPlan>;
}

export function PlanControls({ currency, planState }: Props) {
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
                <CardTitle as='h2'>Build your payoff plan</CardTitle>
                <CardDescription>Choose a monthly commitment you can sustain.</CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-4'>
                <FieldGroup className='gap-4'>
                    <AmountField
                        id='debt-budget'
                        label='Monthly debt budget'
                        currency={currency}
                        value={budgetInput}
                        aria-describedby='debt-budget-help'
                        aria-invalid={!!planMessage || undefined}
                        onChange={handleBudgetChange}
                    >
                        <FieldDescription id='debt-budget-help'>
                            Today’s minimums: {money(minimum)} / month.
                        </FieldDescription>
                        {planMessage && <FieldError>{planMessage}</FieldError>}
                    </AmountField>
                    <Field>
                        <FieldLabel htmlFor='debt-strategy'>Repayment order</FieldLabel>
                        <SelectMenu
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
                            trigger={{
                                size: 'sm',
                                id: 'debt-strategy',
                                className:
                                    'w-full *:data-[slot=select-value]:wrap-anywhere *:data-[slot=select-value]:whitespace-normal',
                            }}
                        />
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
                            <SelectMenu
                                value={String(targetMonths)}
                                onValueChange={handleTargetChange}
                                items={[6, 12, 18, 24, 36, 60].map((value) => ({
                                    value: String(value),
                                    label: `Debt-free within ${value} months`,
                                }))}
                                trigger={{
                                    size: 'sm',
                                    id: 'debt-target',
                                    className:
                                        'w-full *:data-[slot=select-value]:wrap-anywhere *:data-[slot=select-value]:whitespace-normal',
                                }}
                            />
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
