import { useRef, useState } from 'react';

import { useSidebar } from '@kivo/ui/primitive/sidebar';

export function useDashboardLayout() {
    const { setOpenMobile } = useSidebar();
    const [panel, setPanel] = useState<'settings' | 'sign-in' | 'help' | 'spaces'>('settings');
    const [panelOpen, setPanelOpen] = useState(false);
    const sidebarTrigger = useRef<HTMLButtonElement>(null);
    const panelTrigger = useRef<HTMLButtonElement | null>(null);

    const openPanel = (next: typeof panel, trigger: HTMLButtonElement) => {
        panelTrigger.current = trigger;
        setOpenMobile(false);
        setPanel(next);
        setPanelOpen(true);
    };
    const openSettings = (trigger: HTMLButtonElement) => openPanel('settings', trigger);
    const openAccount = (trigger: HTMLButtonElement) => openPanel('sign-in', trigger);
    const openManageSpaces = (trigger: HTMLButtonElement) => openPanel('spaces', trigger);
    const openHelp = (trigger: HTMLButtonElement) => openPanel('help', trigger);
    const finalFocus = () =>
        panelTrigger.current?.checkVisibility() ? panelTrigger.current : sidebarTrigger.current;

    return {
        panel,
        openHelp,
        panelOpen,
        finalFocus,
        openAccount,
        openSettings,
        setPanelOpen,
        sidebarTrigger,
        openManageSpaces,
    };
}
