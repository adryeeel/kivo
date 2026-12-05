import { categories } from '@dashboard/model';
import { formatMonth } from '@dashboard/utils/month';

import { Input } from '@kivo/ui/primitive/input';
import { Button } from '@kivo/ui/primitive/button';
import { SelectMenu } from '@kivo/ui/primitive/select';
import { AmountField } from '@kivo/ui/internal/amount';
import { DatePicker } from '@kivo/ui/primitive/date-picker';
import { Field, FieldError, FieldGroup, FieldLabel } from '@kivo/ui/primitive/field';
import {
    Dialog,
    DialogTitle,
    DialogFooter,
    DialogHeader,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

import { useBillEditor, type BillEditorOptions } from '../hooks/use-bill-editor';

const categoryOptions = categories.map((value) => ({ value, label: value }));

export function BillEditor(props: BillEditorOptions) {
    const { data, month, action } = props;
    const {
        open,
        error,
        ending,
        submit,
        editing,
        setOpen,
        confirmEnd,
        finalFocus,
        startEnding,
        cancelEnding,
        closeOnDismiss,
    } = useBillEditor(props);
    const bill = action.type === 'add' ? undefined : action.bill;
    const paying = action.type === 'pay' ? action.bill : undefined;
    const monthLabel = formatMonth(month, data.workspace.locale);
    const memberOptions = data.members.map(({ id, name }) => ({ value: id, label: name }));
    const oldestMonth = data.months.at(-1)?.value;

    const title = ending
        ? `End ${editing?.name}?`
        : paying
          ? `Record payment for ${paying.name}`
          : editing
            ? `Edit ${editing.name}`
            : 'Add recurring bill';
    const description = ending
        ? `This bill will stop appearing from ${monthLabel}. Earlier bills and recorded payments stay in your history.`
        : paying
          ? `Record the actual payment for ${monthLabel}. Every family member shares the cost evenly.`
          : editing
            ? `Changes apply from ${monthLabel} onward. Earlier months and recorded payments stay as they are.`
            : `This bill will repeat monthly starting in ${monthLabel}.`;

    return (
        <Dialog open={open} onOpenChange={setOpen} onOpenChangeComplete={closeOnDismiss}>
            <DialogContent finalFocus={finalFocus}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                {ending && (
                    <DialogFooter>
                        <Button variant='outline' onClick={cancelEnding}>
                            Back to editing
                        </Button>
                        <Button variant='destructive' onClick={confirmEnd}>
                            Confirm end bill
                        </Button>
                    </DialogFooter>
                )}
                <form hidden={ending} onSubmit={submit}>
                    <FieldGroup className='gap-4'>
                        {!paying && (
                            <Field>
                                <FieldLabel htmlFor='bill-name'>Bill name</FieldLabel>
                                <Input
                                    id='bill-name'
                                    name='name'
                                    required
                                    maxLength={100}
                                    defaultValue={editing?.name}
                                />
                            </Field>
                        )}
                        <AmountField
                            id='bill-amount'
                            name='amount'
                            label={paying ? 'Amount paid' : 'Expected amount'}
                            currency={data.workspace.currency}
                            defaultValue={bill ? (bill.amountMinor / 100).toFixed(2) : ''}
                            required
                        />
                        {paying ? (
                            <>
                                <Field>
                                    <FieldLabel htmlFor='bill-payer'>Who paid?</FieldLabel>
                                    <SelectMenu
                                        name='payer'
                                        defaultValue={data.currentMemberId}
                                        items={memberOptions}
                                        trigger={{ id: 'bill-payer' }}
                                    />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor='bill-date'>Payment date</FieldLabel>
                                    <DatePicker
                                        id='bill-date'
                                        name='date'
                                        label='payment date'
                                        defaultValue={data.asOf}
                                        min={oldestMonth && `${oldestMonth}-01`}
                                        max={data.asOf}
                                    />
                                </Field>
                            </>
                        ) : (
                            <>
                                <Field>
                                    <FieldLabel htmlFor='bill-day'>Due day of the month</FieldLabel>
                                    <Input
                                        id='bill-day'
                                        name='dueDay'
                                        type='number'
                                        min={1}
                                        max={31}
                                        required
                                        defaultValue={editing?.dueDay}
                                    />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor='bill-category'>Category</FieldLabel>
                                    <SelectMenu
                                        name='category'
                                        defaultValue={editing?.category ?? 'Home'}
                                        items={categoryOptions}
                                        trigger={{ id: 'bill-category' }}
                                    />
                                </Field>
                            </>
                        )}
                        {error && <FieldError>{error}</FieldError>}
                        <DialogFooter>
                            {editing && (
                                <Button variant='outline' onClick={startEnding}>
                                    End bill
                                </Button>
                            )}
                            <Button type='submit'>
                                {paying ? 'Save payment' : 'Save recurring bill'}
                            </Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
