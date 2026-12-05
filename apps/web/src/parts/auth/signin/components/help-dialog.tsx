import { Button } from '@kivo/ui/primitive/button';
import {
    Dialog,
    DialogTitle,
    DialogClose,
    DialogHeader,
    DialogFooter,
    DialogTrigger,
    DialogContent,
    DialogDescription,
} from '@kivo/ui/primitive/dialog';

export function SigninHelp() {
    return (
        <Dialog>
            <DialogTrigger
                render={<Button variant='link' />}
                className='-my-2 h-auto min-h-11 max-w-full px-0 whitespace-normal'
            >
                Forgot password?
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Password recovery</DialogTitle>
                    <DialogDescription>
                        Password recovery is unavailable right now.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose render={<Button />} className='w-full'>
                        Got it
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
