import { useRef, useState } from 'react';

export function useDashboardLayout() {
    const [panel, setPanel] = useState<'settings' | 'help' | 'spaces'>('settings');
    const [panelOpen, setPanelOpen] = useState(false);
    const sidebarTrigger = useRef<HTMLButtonElement>(null);
    const panelTrigger = useRef<HTMLButtonElement | null>(null);

    const openPanel = (next: typeof panel, trigger: HTMLButtonElement) => {
        panelTrigger.current = trigger;
        setPanel(next);
        setPanelOpen(true);
    };
    const openSettings = (trigger: HTMLButtonElement) => openPanel('settings', trigger);
    const openManageSpaces = (trigger: HTMLButtonElement) => openPanel('spaces', trigger);
    const openHelp = (trigger: HTMLButtonElement) => openPanel('help', trigger);
    const finalFocus = () =>
        panelTrigger.current?.checkVisibility() ? panelTrigger.current : sidebarTrigger.current;

    return {
        panel,
        openHelp,
        panelOpen,
        finalFocus,
        panelTrigger,
        openSettings,
        setPanelOpen,
        sidebarTrigger,
        openManageSpaces,
    };
}
